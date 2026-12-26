"""`SellerVault`: رمزنگاری کلید مادر، مانیفست مشتری و مجوزها.

از تقسیم `manager.py` در نسخهٔ ۵.۴۱ بیرون کشیده شد؛ بدنهٔ هیچ تابع/کلاسی عوض نشده است.
"""
from __future__ import annotations

import contextlib
import csv
import datetime as dt
import hashlib
import hmac
import io
import json
import math
import os
import re
import secrets
import tempfile
import threading
import time
from pathlib import Path
from typing import Any
from server.core.license_guard import (  # noqa: E402
    LICENSE_MODULES,
    MODULE_LABELS_FA,
    VENDOR_CONTACT_KEYS,
    LicenseError,
    SECURITY_GATE,
    compute_hardware_id,
    ed25519_public_key,
    get_vendor_contact_info,
    issue_license_token,
    issue_password_reset_token,
    normalize_hardware_id,
    normalize_vendor_contact_dict,
    plan_label_fa,
    verify_license_token,
)
from license_tool.manager_config import (
    CUSTOM_MASTER_PBKDF2_ITERS,
    MASTER_SECRET_BYTES,
    PUBLIC_KEY_MODULE_PATH,
    VENDOR_CONFIG_PY_PATH,
    VENDOR_CONTACT_JSON_PATH,
    _DIGIT_TRANS,
    _PUBLIC_KEY_MODULE_TEMPLATE,
)


def default_seller_dir() -> Path:
    raw = os.environ.get("HY_WAREHOUSE_SELLER_DIR", "").strip()
    if raw:
        return Path(raw)
    return Path(os.path.expanduser("~")) / ".hy-warehouse-seller"


def derive_ed25519_seed_from_master_256b(master_256b: bytes) -> bytes:
    """Derive a deterministic 32-byte Ed25519 signing seed from a 256-byte Master Root Secret."""
    if len(master_256b) != MASTER_SECRET_BYTES:
        raise ValueError(f"کلید مادر ریشه باید دقیقاً {MASTER_SECRET_BYTES} بایت (۲۰۴۸ بیت) باشد.")
    return hmac.new(b"CS4-Ed25519-MasterRoot-256B-v1", master_256b, hashlib.sha512).digest()[:32]


def derive_master_256b_from_user_input(raw_secret: str) -> tuple[bytes, str]:
    """Convert seller's custom secret (512-char hex OR custom passphrase >=16 chars) into 256 bytes."""
    cleaned = str(raw_secret or "").strip()
    if len(cleaned) < 16:
        raise ValueError(
            "کلید یا عبارت مادر دلخواه شما برای امنیت کامل باید حداقل ۱۶ کاراکتر باشد "
            "(یا ۵۱۲ کاراکتر هگز برای کلید خام ۲۵۶ بایتی)."
        )
    compact_hex = re.sub(r"\s+", "", cleaned)
    if len(compact_hex) == MASTER_SECRET_BYTES * 2 and re.fullmatch(r"[0-9a-fA-F]+", compact_hex):
        return bytes.fromhex(compact_hex), "hex256b"
    derived = hashlib.pbkdf2_hmac(
        "sha512",
        cleaned.encode("utf-8"),
        b"CS4-SellerMasterKey-256B-Salt-v1",
        CUSTOM_MASTER_PBKDF2_ITERS,
        dklen=MASTER_SECRET_BYTES,
    )
    return derived, "passphrase_pbkdf2_256b"


def normalize_customer_phone(raw_phone: str, *, required: bool = True) -> str:
    """Normalize Iranian/international mobile numbers (supports Persian/Arabic digits)."""
    cleaned = str(raw_phone or "").translate(_DIGIT_TRANS).strip()
    if not cleaned:
        if required:
            raise ValueError("شماره موبایل مشتری الزامی است.")
        return ""
    cleaned = re.sub(r"[\s\-\(\)\.]+", "", cleaned)
    if cleaned.startswith("+98"):
        cleaned = "0" + cleaned[3:]
    elif cleaned.startswith("0098"):
        cleaned = "0" + cleaned[4:]
    elif cleaned.startswith("98") and len(cleaned) == 12:
        cleaned = "0" + cleaned[2:]
    elif len(cleaned) == 10 and cleaned.startswith("9") and cleaned.isdigit():
        cleaned = "0" + cleaned

    if cleaned.startswith("+"):
        digits_part = cleaned[1:]
        if not digits_part.isdigit() or not (7 <= len(digits_part) <= 15):
            raise ValueError("شماره موبایل مشتری معتبر نیست (نمونهٔ صحیح: 09123456789).")
        return "+" + digits_part

    if not cleaned.isdigit():
        raise ValueError("شماره موبایل فقط باید شامل ارقام باشد (نمونه: 09123456789).")
    if cleaned.startswith("09") and len(cleaned) != 11:
        raise ValueError("شماره موبایل ایران باید ۱۱ رقم و با 09 شروع شود (مثلاً 09123456789).")
    if not (7 <= len(cleaned) <= 15):
        raise ValueError("تعداد ارقام شماره موبایل معتبر نیست (نمونه: 09123456789).")
    return cleaned


def _atomic_write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    tmp_path = Path(tmp_name)
    try:
        if os.name != "nt":
            with contextlib.suppress(OSError):
                os.fchmod(fd, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, ensure_ascii=False, indent=2)
            handle.flush()
            with contextlib.suppress(OSError):
                os.fsync(handle.fileno())
        os.replace(tmp_path, path)
    finally:
        if tmp_path.exists():
            with contextlib.suppress(OSError):
                tmp_path.unlink()


def _atomic_write_bytes(path: Path, payload: bytes) -> None:
    """Write raw bytes atomically (temp file + `os.replace`)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    tmp_path = Path(tmp_name)
    try:
        if os.name != "nt":
            with contextlib.suppress(OSError):
                os.fchmod(fd, 0o600)
        with os.fdopen(fd, "wb") as handle:
            handle.write(payload)
            handle.flush()
            with contextlib.suppress(OSError):
                os.fsync(handle.fileno())
        os.replace(tmp_path, path)
    finally:
        if tmp_path.exists():
            with contextlib.suppress(OSError):
                tmp_path.unlink()


def _atomic_write_text(path: Path, text: str) -> None:
    """Write a text file atomically (temp file + `os.replace`) so it is never left half-written."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    tmp_path = Path(tmp_name)
    try:
        if os.name != "nt":
            with contextlib.suppress(OSError):
                os.fchmod(fd, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(text)
            handle.flush()
            with contextlib.suppress(OSError):
                os.fsync(handle.fileno())
        os.replace(tmp_path, path)
    finally:
        if tmp_path.exists():
            with contextlib.suppress(OSError):
                tmp_path.unlink()


class SellerKeyLostError(RuntimeError):
    """Raised when the seller's private master key is missing and must not be silently replaced.

    Silently creating a brand-new keypair would invalidate **every** license the seller
    already issued to customers, so this is always surfaced to the seller instead.
    """


def _safe_csv_cell(value: Any) -> Any:
    """Prevent Excel/LibreOffice formula evaluation & `+` phone truncation in exported CSV cells."""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return value
    text = str(value if value is not None else "")
    stripped = text.lstrip(" \t\r\n")
    if stripped.startswith(("=", "+", "-", "@")) or text.startswith(("\t", "\r")):
        return "'" + text
    return text


class SellerVault:
    """Manages 256-byte Master Key + Ed25519 signing, Vendor Contact Config, and Customer CRM."""

    def __init__(
        self,
        seller_dir: Path | None = None,
        public_key_py: Path | None = None,
        vendor_json_path: Path | None = None,
        vendor_py_path: Path | None = None,
    ) -> None:
        self._lock = threading.RLock()
        self.seller_dir = Path(seller_dir) if seller_dir is not None else default_seller_dir()
        self.public_key_py = Path(public_key_py) if public_key_py is not None else PUBLIC_KEY_MODULE_PATH
        self.vendor_json_path = Path(vendor_json_path) if vendor_json_path is not None else VENDOR_CONTACT_JSON_PATH
        self.vendor_py_path = Path(vendor_py_path) if vendor_py_path is not None else VENDOR_CONFIG_PY_PATH

    @property
    def master_key_path(self) -> Path:
        return self.seller_dir / "seller_master_key.json"

    @property
    def master_key_backup_path(self) -> Path:
        """Second, independent copy of the master key so a single deletion cannot kill it."""
        return self.seller_dir / "backup" / "seller_master_key.json"

    @property
    def history_path(self) -> Path:
        return self.seller_dir / "issued_licenses.json"

    @property
    def customers_path(self) -> Path:
        return self.seller_dir / "seller_customers.json"

    def ensure_master_key(
        self,
        *,
        sync_source: bool = True,
        allow_create: bool = True,
        force_new_key: bool = False,
    ) -> dict[str, Any]:
        """Return the seller's master key record, restoring it from the backup when needed.

        v4.32: the master key is the one thing that must never change silently - replacing it
        invalidates every license the seller already issued. Therefore:
        - a missing vault file is restored from the automatic backup copy when possible,
        - a completely missing vault is **not** regenerated while licenses exist unless the
          seller explicitly asks for it (`force_new_key=True`).
        """
        with self._lock:
            return self._ensure_master_key_unlocked(
                sync_source=sync_source,
                allow_create=allow_create,
                force_new_key=force_new_key,
            )

    def _restore_master_key_from_backup(self) -> dict[str, Any] | None:
        """Copy the backup master key back to its main location (returns the loaded record)."""
        backup = self.master_key_backup_path
        if not backup.is_file():
            return None
        try:
            payload = backup.read_bytes()
            self.master_key_path.parent.mkdir(parents=True, exist_ok=True)
            _atomic_write_bytes(self.master_key_path, payload)
            return json.loads(payload.decode("utf-8"))
        except Exception:
            return None

    def _write_master_key_record(self, record: dict[str, Any]) -> None:
        """Persist the master key to its main location **and** to the independent backup copy."""
        _atomic_write_json(self.master_key_path, record)
        with contextlib.suppress(Exception):
            _atomic_write_json(self.master_key_backup_path, record)

    def _vault_looks_lost(self) -> bool:
        """True when the vault is missing but real history or an embedded key proves it existed.

        v4.43: a completely empty seller dir (no history files, no backup, no
        customers) is the *brand-new-seller* case and must NOT be treated as a
        lost vault, otherwise the very first run of the manufacturer always gets
        stuck on the recovery page instead of starting cleanly.
        """
        if not self.seller_dir.is_dir():
            return False
        try:
            has_any_file = any(p.is_file() for p in self.seller_dir.rglob("*"))
        except Exception:
            has_any_file = False
        if not has_any_file:
            return False
        issued = len(self.list_history()) or len(self._load_raw_customers())
        embedded = self.embedded_public_key_hex()
        real_embedded = bool(embedded) and set(embedded) != {"0"}
        return bool(issued) or (real_embedded and bool(embedded))

    def _ensure_master_key_unlocked(
        self,
        *,
        sync_source: bool = True,
        allow_create: bool = True,
        force_new_key: bool = False,
        _restored_from_backup: bool = False,
    ) -> dict[str, Any]:
        record: dict[str, Any] | None = None
        needs_upgrade_save = False
        if self.master_key_path.is_file():
            try:
                loaded = json.loads(self.master_key_path.read_text(encoding="utf-8"))
                raw_master_hex = str(loaded.get("master_secret_256b_hex") or "").strip()
                raw_seed_hex = str(loaded.get("private_seed_hex") or "").strip()
                master_bytes: bytes | None = None
                if raw_master_hex:
                    candidate = bytes.fromhex(raw_master_hex)
                    if len(candidate) == MASTER_SECRET_BYTES:
                        master_bytes = candidate
                if raw_seed_hex:
                    seed = bytes.fromhex(raw_seed_hex)
                    if len(seed) != 32:
                        raise ValueError("طول کلید امضا معتبر نیست.")
                elif master_bytes is not None:
                    seed = derive_ed25519_seed_from_master_256b(master_bytes)
                else:
                    raise ValueError("کلید خصوصی در فایل یافت نشد.")

                if master_bytes is None:
                    # Seamless upgrade of existing v1 vault: preserve exact Ed25519 signing seed
                    # so zero previously issued customer keys break, while attaching a 256-byte vault secret.
                    master_bytes = secrets.token_bytes(MASTER_SECRET_BYTES)
                    needs_upgrade_save = True

                pub = ed25519_public_key(seed)
                record = {
                    "v": 2,
                    "key_scheme": "Ed25519+MasterRoot256B",
                    "master_secret_bytes": MASTER_SECRET_BYTES,
                    "created_at": str(loaded.get("created_at") or dt.datetime.now(dt.timezone.utc).isoformat()),
                    "master_secret_256b_hex": master_bytes.hex(),
                    "private_seed_hex": seed.hex(),
                    "public_key_hex": pub.hex(),
                    "fingerprint": hashlib.sha256(pub).hexdigest()[:16].upper(),
                }
            except Exception as exc:
                # A damaged vault file must not kill the seller's key: fall back to the
                # independent backup copy before giving up.
                if not _restored_from_backup and self.master_key_backup_path.is_file():
                    restored = self._restore_master_key_from_backup()
                    if restored is not None:
                        return self._ensure_master_key_unlocked(
                            sync_source=sync_source,
                            allow_create=allow_create,
                            force_new_key=force_new_key,
                            _restored_from_backup=True,
                        )
                raise RuntimeError(f"فایل کلید مادر فروشنده آسیب دیده است: {exc}") from exc
        elif self.master_key_backup_path.is_file():
            # The main vault file vanished (deleted / moved / cleaned): restore it from the
            # independent backup copy so the seller's key - and every issued license - survives.
            restored = self._restore_master_key_from_backup()
            if restored is not None:
                return self._ensure_master_key_unlocked(
                    sync_source=sync_source,
                    allow_create=allow_create,
                    force_new_key=force_new_key,
                    _restored_from_backup=True,
                )

        if record is None:
            if self._vault_looks_lost() and not force_new_key:
                raise SellerKeyLostError(
                    "کلید مادر فروشنده در پوشهٔ خصوصی پیدا نشد، ولی لایسنس‌هایی قبلاً صادر شده‌اند. "
                    "ساخت کلید جدید همهٔ لایسنس‌های صادرشده را از کار می‌اندازد؛ "
                    "ابتدا فایل پشتیبان کلید را برگردانید (پوشهٔ backup داخل پوشهٔ فروشنده) "
                    "یا از بخش «بازیابی کلید» در پنل فروشنده استفاده کنید."
                )
            if not allow_create and not force_new_key:
                raise SellerKeyLostError(
                    "کلید مادر فروشنده در پوشهٔ خصوصی پیدا نشد و ساخت خودکار آن غیرفعال است."
                )
            master_bytes = secrets.token_bytes(MASTER_SECRET_BYTES)
            seed = derive_ed25519_seed_from_master_256b(master_bytes)
            pub = ed25519_public_key(seed)
            record = {
                "v": 2,
                "key_scheme": "Ed25519+MasterRoot256B",
                "master_secret_bytes": MASTER_SECRET_BYTES,
                "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
                "master_secret_256b_hex": master_bytes.hex(),
                "private_seed_hex": seed.hex(),
                "public_key_hex": pub.hex(),
                "fingerprint": hashlib.sha256(pub).hexdigest()[:16].upper(),
            }
            needs_upgrade_save = True

        if needs_upgrade_save:
            self._write_master_key_record(record)
        else:
            # Keep the independent backup copy in sync with the live vault.
            with contextlib.suppress(Exception):
                if not self.master_key_backup_path.is_file():
                    _atomic_write_json(self.master_key_backup_path, record)
        if sync_source:
            self.sync_public_key_to_source(record["public_key_hex"])
        return record

    @staticmethod
    def generate_random_master_key_hex() -> str:
        """Return a fresh random 256-byte (512 hex chars) Master Key candidate without saving yet."""
        return secrets.token_bytes(MASTER_SECRET_BYTES).hex()

    def set_custom_master_key(self, raw_secret: str, *, sync_source: bool = True) -> dict[str, Any]:
        """Set seller's own custom Master Key (512-char hex or custom passphrase >= 16 chars) and sync."""
        master_bytes, input_mode = derive_master_256b_from_user_input(raw_secret)
        seed = derive_ed25519_seed_from_master_256b(master_bytes)
        pub = ed25519_public_key(seed)
        record = {
            "v": 2,
            "key_scheme": "Ed25519+MasterRoot256B",
            "input_mode": input_mode,
            "master_secret_bytes": MASTER_SECRET_BYTES,
            "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
            "master_secret_256b_hex": master_bytes.hex(),
            "private_seed_hex": seed.hex(),
            "public_key_hex": pub.hex(),
            "fingerprint": hashlib.sha256(pub).hexdigest()[:16].upper(),
        }
        with self._lock:
            self._write_master_key_record(record)
            if sync_source:
                self.sync_public_key_to_source(record["public_key_hex"])
        return record

    def get_vendor_contact(self) -> dict[str, str]:
        """Read current vendor contact settings from `vendor_contact.json` / `_vendor_config.py`."""
        merged: dict[str, Any] = dict(get_vendor_contact_info())
        if self.vendor_json_path.is_file():
            with contextlib.suppress(Exception):
                loaded = json.loads(self.vendor_json_path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    merged.update(loaded)
        return normalize_vendor_contact_dict(merged)

    def sync_vendor_contact_to_source(self, info: dict[str, str]) -> None:
        """Write customer-facing contact channels into `server/core/_vendor_config.py` for the installer build."""
        norm = normalize_vendor_contact_dict(info)
        lines = [
            '"""Embedded customer-facing vendor contact & support channels for H&Y Warehouse.',
            "",
            "HOW TO CUSTOMIZE BEFORE BUILDING the installer:",
            "1. Visual method (recommended): Run `license_manager.bat` and open the tab",
            "   «⚙️ کلید مادر و اطلاعات داخل EXE», edit your phone/Telegram/WhatsApp/Eitaa/hours/website,",
            "   and click «ذخیره و همگام‌سازی برای ساخت EXE».",
            "2. Direct file method: Edit `vendor_contact.json` in the project root with Notepad; running",
            "   `installer/build_offline.bat` automatically syncs `vendor_contact.json` into this module",
            "   before building `HY-Warehouse.exe`.",
            '"""',
            "",
            "from __future__ import annotations",
            "",
            "VENDOR_CONTACT_INFO: dict[str, str] = {",
        ]
        for k in VENDOR_CONTACT_KEYS:
            val_json = json.dumps(norm[k], ensure_ascii=False)
            lines.append(f'    "{k}": {val_json},')
        lines.append("}")
        lines.append("")
        self.vendor_py_path.parent.mkdir(parents=True, exist_ok=True)
        self.vendor_py_path.write_text("\n".join(lines), encoding="utf-8")
        with contextlib.suppress(Exception):
            import server.core._vendor_config as vc_mod

            vc_mod.VENDOR_CONTACT_INFO = dict(norm)

    def save_vendor_contact(self, payload: dict[str, Any], *, sync_source: bool = True) -> dict[str, str]:
        """Validate, save to `vendor_contact.json`, and sync to `_vendor_config.py` for the installer build."""
        raw_phone = str((payload or {}).get("supportPhone") or "").strip()
        if not raw_phone:
            raise ValueError("شماره تماس پشتیبانی نمی‌تواند خالی باشد.")
        norm = normalize_vendor_contact_dict({**(payload or {}), "supportPhone": raw_phone})
        with self._lock:
            _atomic_write_json(self.vendor_json_path, norm)
            if sync_source:
                self.sync_vendor_contact_to_source(norm)
        return norm

    def sync_all_before_exe_build(self) -> dict[str, Any]:
        """Ensure both `_public_key.py` and `_vendor_config.py` reflect latest seller settings before `.exe` build."""
        with self._lock:
            key_rec = self.ensure_master_key(sync_source=True, allow_create=True)
            vendor = self.get_vendor_contact()
            self.sync_vendor_contact_to_source(vendor)
            status = self.key_status()
            return {"key": key_rec, "vendorContact": vendor, "keyStatus": status}

    def import_master_key(self, payload: dict[str, Any], *, sync_source: bool = True) -> dict[str, Any]:
        with self._lock:
            return self._import_master_key_unlocked(payload, sync_source=sync_source)

    def _import_master_key_unlocked(self, payload: dict[str, Any], *, sync_source: bool = True) -> dict[str, Any]:
        # Accept either full bundle `{"backup": {...}, "customers": [...], "history": [...]}` or raw key dict
        key_obj = payload.get("backup") if isinstance(payload.get("backup"), dict) else payload
        if not isinstance(key_obj, dict):
            raise ValueError("فرمت فایل پشتیبان کلید مادر معتبر نیست.")

        raw_master_hex = str(key_obj.get("master_secret_256b_hex") or "").strip()
        raw_seed_hex = str(key_obj.get("private_seed_hex") or "").strip()
        master_bytes: bytes | None = None
        if raw_master_hex:
            try:
                mb = bytes.fromhex(raw_master_hex)
            except ValueError as exc:
                raise ValueError("فرمت هگز کلید مادر ۲۵۶ بایتی نامعتبر است.") from exc
            if len(mb) != MASTER_SECRET_BYTES:
                raise ValueError("کلید مادر ۲۵۶ بایتی باید دقیقاً ۲۵۶ بایت (۵۱۲ کاراکتر هگز) باشد.")
            master_bytes = mb

        if raw_seed_hex:
            try:
                seed = bytes.fromhex(raw_seed_hex)
            except ValueError as exc:
                raise ValueError("فرمت فایل پشتیبان کلید مادر معتبر نیست.") from exc
            if len(seed) != 32:
                raise ValueError("کلید امضای Ed25519 باید دقیقاً ۳۲ بایت باشد.")
        elif master_bytes is not None:
            seed = derive_ed25519_seed_from_master_256b(master_bytes)
        else:
            raise ValueError("فایل پشتیبان فاقد کلید مادر معتبر است.")

        if master_bytes is None:
            master_bytes = secrets.token_bytes(MASTER_SECRET_BYTES)

        pub = ed25519_public_key(seed)
        record = {
            "v": 2,
            "key_scheme": "Ed25519+MasterRoot256B",
            "master_secret_bytes": MASTER_SECRET_BYTES,
            "created_at": str(key_obj.get("created_at") or dt.datetime.now(dt.timezone.utc).isoformat()),
            "master_secret_256b_hex": master_bytes.hex(),
            "private_seed_hex": seed.hex(),
            "public_key_hex": pub.hex(),
            "fingerprint": hashlib.sha256(pub).hexdigest()[:16].upper(),
        }
        self._write_master_key_record(record)

        # If the backup bundle also carries customer directory or history, merge them safely!
        if isinstance(payload.get("customers"), list) and payload["customers"]:
            existing_custs = {str(c.get("customerId") or ""): c for c in self._load_raw_customers()}
            for cust in payload["customers"]:
                if isinstance(cust, dict) and cust.get("customerId"):
                    existing_custs[str(cust["customerId"])] = cust
            _atomic_write_json(self.customers_path, list(existing_custs.values()))

        if isinstance(payload.get("history"), list) and payload["history"]:
            existing_hist = self.list_history()
            seen_ids = {str(h.get("licenseId") or "") for h in existing_hist}
            for item in payload["history"]:
                if isinstance(item, dict) and str(item.get("licenseId") or "") not in seen_ids:
                    existing_hist.append(item)
            _atomic_write_json(self.history_path, existing_hist[:2000])

        if sync_source:
            self.sync_public_key_to_source(record["public_key_hex"])
        return record

    def sync_public_key_to_source(self, public_key_hex: str) -> bool:
        """Write the seller's public verification key into the app source file.

        v4.32 (root-cause hardening):
        - The key is validated (exactly 32 bytes / 64 hex chars, valid Ed25519 curve point)
          before anything is written.
        - The file is rewritten **atomically** (temp file + `os.replace`) so a crash or a
          power cut can never leave a truncated / duplicated key behind.
        - A damaged file (missing, split over several lines, stale 64-byte value, ...) is
          **repaired** into the canonical single-line form instead of staying broken
          forever - a broken embedded key makes every license check fail.
        """
        key_hex = str(public_key_hex or "").strip().lower()
        if not re.fullmatch(r"[0-9a-f]{64}", key_hex):
            raise ValueError("کلید عمومی فروشنده معتبر نیست (باید دقیقاً ۶۴ کاراکتر هگز باشد).")
        try:
            from server.core.license_guard import _decode_point

            if _decode_point(bytes.fromhex(key_hex)) is None:
                raise ValueError("کلید عمومی فروشنده یک نقطهٔ معتبر Ed25519 نیست.")
        except ImportError:
            pass

        current_text = ""
        if self.public_key_py.is_file():
            try:
                current_text = self.public_key_py.read_text(encoding="utf-8")
            except OSError:
                current_text = ""

        updated_text = current_text
        if current_text:
            pattern = r'(PUBLIC_VERIFY_KEY_HEX:\s*str\s*=\s*\(\s*")([0-9a-fA-F]{64})("\s*\))'
            updated_text, count = re.subn(
                pattern,
                rf"\g<1>{key_hex}\g<3>",
                current_text,
                count=1,
            )
            if count == 0:
                pattern_flat = r'(PUBLIC_VERIFY_KEY_HEX(?:\s*:\s*str)?\s*=\s*")([0-9a-fA-F]{64})(")'
                updated_text, count = re.subn(
                    pattern_flat,
                    rf"\g<1>{key_hex}\g<3>",
                    current_text,
                    count=1,
                )
            # A file that still carries extra/duplicated 64-hex chunks (e.g. a key that was
            # split over two lines) is damaged: rewrite it in the canonical form.
            if count == 0 or len(re.findall(r"[0-9a-fA-F]{64}", updated_text)) != 1:
                updated_text = ""
        if not updated_text:
            updated_text = _PUBLIC_KEY_MODULE_TEMPLATE.format(key_hex=key_hex)

        if updated_text != current_text:
            _atomic_write_text(self.public_key_py, updated_text)

        with contextlib.suppress(Exception):
            import server.core._public_key as pub_mod

            pub_mod.PUBLIC_VERIFY_KEY_HEX = key_hex
        return True

    def embedded_public_key_hex(self) -> str:
        """Return the public key currently embedded in the app source (empty when unusable)."""
        if not self.public_key_py.is_file():
            return ""
        try:
            text = self.public_key_py.read_text(encoding="utf-8")
        except OSError:
            return ""
        found = re.findall(r"[0-9a-fA-F]{64}", text)
        return found[0].lower() if found else ""

    def key_status(self) -> dict[str, Any]:
        """Summarize the seller key state for the panel / build output."""
        embedded = self.embedded_public_key_hex()
        vault_pub = ""
        if self.master_key_path.is_file():
            try:
                loaded = json.loads(self.master_key_path.read_text(encoding="utf-8"))
                vault_pub = str(loaded.get("public_key_hex") or "").strip().lower()
            except Exception:
                vault_pub = ""
        has_backup = self.master_key_backup_path.is_file()
        issued = len(self.list_history()) or len(self._load_raw_customers())
        warnings: list[str] = []
        if not vault_pub and not has_backup:
            warnings.append(
                "کلید مادر فروشنده پیدا نشد. اگر کلید جدیدی ساخته شود، همهٔ لایسنس‌های صادرشده از کار می‌افتند؛ "
                "فایل پشتیبان کلید را برگردانید."
            )
        elif vault_pub and embedded and vault_pub != embedded:
            warnings.append(
                "کلید داخل برنامه با کلید فروشنده یکی نیست. پیش از ساخت EXE همگام‌سازی خودکار انجام می‌شود، "
                "ولی اگر نسخهٔ قدیمی نصب شده باشد مشتریان باید لایسنس را دوباره وارد کنند."
            )
        if not has_backup and vault_pub:
            warnings.append("نسخهٔ پشتیبان کلید مادر ساخته نشده است؛ توصیه می‌شود پشتیبان‌گیری شود.")
        return {
            "vaultPublicKey": vault_pub,
            "embeddedPublicKey": embedded,
            "inSync": bool(vault_pub) and vault_pub == embedded,
            "backupExists": has_backup,
            "issuedCount": issued,
            "masterKeyPath": str(self.master_key_path),
            "backupPath": str(self.master_key_backup_path),
            "warnings": warnings,
        }

    def list_history(self) -> list[dict[str, Any]]:
        if not self.history_path.is_file():
            return []
        try:
            items = json.loads(self.history_path.read_text(encoding="utf-8"))
            return items if isinstance(items, list) else []
        except Exception:
            return []

    def _load_raw_customers(self) -> list[dict[str, Any]]:
        if not self.customers_path.is_file():
            return []
        try:
            items = json.loads(self.customers_path.read_text(encoding="utf-8"))
            return [c for c in items if isinstance(c, dict)] if isinstance(items, list) else []
        except Exception:
            return []

    def upsert_customer(
        self,
        *,
        first_name: str,
        last_name: str,
        phone: str,
        hardware_id: str = "",
        note: str = "",
        customer_id: str = "",
        allow_clear_note: bool = False,
    ) -> dict[str, Any]:
        fn = str(first_name or "").strip()[:80]
        ln = str(last_name or "").strip()[:80]
        if not fn:
            raise ValueError("وارد کردن «نام» مشتری الزامی است.")
        if not ln:
            raise ValueError("وارد کردن «نام خانوادگی» مشتری الزامی است.")
        norm_phone = normalize_customer_phone(phone, required=True)
        norm_hwid = normalize_hardware_id(hardware_id) if str(hardware_id or "").strip() else ""
        clean_note = str(note or "").strip()[:400]
        now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

        with self._lock:
            customers = self._load_raw_customers()
            target: dict[str, Any] | None = None
            cid_clean = str(customer_id or "").strip()
            if cid_clean:
                for cust in customers:
                    if str(cust.get("customerId") or "") == cid_clean:
                        target = cust
                        break
            if target is None:
                for cust in customers:
                    if str(cust.get("phone") or "") == norm_phone:
                        target = cust
                        break
            if target is None and norm_hwid:
                for cust in customers:
                    hw_list = cust.get("hardwareIds") or []
                    if isinstance(hw_list, list) and norm_hwid in hw_list:
                        target = cust
                        break

            if target is None:
                target = {
                    "customerId": "CUST-" + secrets.token_hex(5).upper(),
                    "firstName": fn,
                    "lastName": ln,
                    "fullName": f"{fn} {ln}".strip(),
                    "phone": norm_phone,
                    "hardwareIds": [norm_hwid] if norm_hwid else [],
                    "note": clean_note,
                    "createdIso": now_iso,
                    "updatedIso": now_iso,
                }
                customers.insert(0, target)
            else:
                target["firstName"] = fn
                target["lastName"] = ln
                target["fullName"] = f"{fn} {ln}".strip()
                target["phone"] = norm_phone
                hw_list = [str(x) for x in (target.get("hardwareIds") or []) if str(x).strip()]
                if norm_hwid and norm_hwid not in hw_list:
                    hw_list.insert(0, norm_hwid)
                target["hardwareIds"] = hw_list
                if clean_note or allow_clear_note or "note" not in target:
                    target["note"] = clean_note
                target["updatedIso"] = now_iso

            _atomic_write_json(self.customers_path, customers[:5000])
            return dict(target)

    def delete_customer(self, customer_id: str) -> bool:
        cid = str(customer_id or "").strip()
        if not cid:
            raise ValueError("شناسهٔ مشتری مشخص نشده است.")
        with self._lock:
            customers = self._load_raw_customers()
            filtered = [c for c in customers if str(c.get("customerId") or "") != cid]
            if len(filtered) == len(customers):
                return False
            _atomic_write_json(self.customers_path, filtered)
            return True

    def list_customers(self, *, now_ts: float | None = None) -> list[dict[str, Any]]:
        """Return all customers enriched with live per-module status computed from issued history."""
        now_int = int(now_ts if now_ts is not None else time.time())
        raw_customers = self._load_raw_customers()
        history = self.list_history()

        enriched: list[dict[str, Any]] = []
        for cust in raw_customers:
            cid = str(cust.get("customerId") or "")
            c_phone = str(cust.get("phone") or "")
            c_hwids = set(str(x) for x in (cust.get("hardwareIds") or []) if x)

            # Match history items belonging to this customer (history is newest-first)
            matched_hist = [
                h
                for h in history
                if (cid and str(h.get("customerId") or "") == cid)
                or (c_phone and str(h.get("phone") or "") == c_phone)
                or (str(h.get("hardwareId") or "") in c_hwids)
            ]

            # Best grant per module across additive keys issued to this customer
            mod_live: dict[str, dict[str, Any]] = {}
            for m in LICENSE_MODULES:
                best: dict[str, Any] | None = None
                best_rank: tuple[int, int] = (-1, -1)
                for h in matched_hist:
                    h_mods = h.get("modules")
                    if isinstance(h_mods, dict) and m in h_mods:
                        cand = h_mods[m]
                        cand_exp = cand.get("expiresAt")
                        cand_rank = (2, 0) if (cand_exp is None or cand.get("plan") == "lifetime") else (1, int(cand_exp))
                        if cand_rank > best_rank:
                            best = cand
                            best_rank = cand_rank
                            if cand_rank[0] == 2:
                                break
                if best is None:
                    mod_live[m] = {"state": "none", "label": MODULE_LABELS_FA[m], "text": "صادرنشده", "daysRemaining": None}
                    continue
                exp = best.get("expiresAt")
                if exp is None or best.get("plan") == "lifetime":
                    mod_live[m] = {
                        "state": "lifetime",
                        "label": MODULE_LABELS_FA[m],
                        "text": "دائمی",
                        "daysRemaining": None,
                        "expiresAt": None,
                    }
                else:
                    rem_sec = int(exp) - now_int
                    if rem_sec <= 0:
                        mod_live[m] = {
                            "state": "expired",
                            "label": MODULE_LABELS_FA[m],
                            "text": "منقضی‌شده",
                            "daysRemaining": 0,
                            "expiresAt": int(exp),
                        }
                    else:
                        rem_days = max(1, math.ceil(rem_sec / 86400))
                        rem_hrs = max(0, rem_sec // 3600)
                        txt = f"{rem_days} روز مانده" if rem_sec >= 86400 else f"{max(1, rem_hrs)} ساعت مانده"
                        mod_live[m] = {
                            "state": "expiring" if rem_days <= 7 else "active",
                            "label": MODULE_LABELS_FA[m],
                            "text": txt,
                            "daysRemaining": rem_days,
                            "remainingSeconds": rem_sec,
                            "expiresAt": int(exp),
                        }

            states = [mod_live[m]["state"] for m in LICENSE_MODULES]
            if any(s == "expiring" for s in states):
                overall = "expiring"
            elif any(s in {"lifetime", "active"} for s in states):
                overall = "active"
            elif any(s == "expired" for s in states):
                overall = "expired"
            else:
                overall = "no_license"

            enriched.append(
                {
                    **cust,
                    "issuedCount": len(matched_hist),
                    "lastIssuedIso": matched_hist[0].get("issuedIso", "") if matched_hist else "",
                    "overallStatus": overall,
                    "modulesLive": mod_live,
                }
            )
        return enriched

    def export_customers_csv(self, *, now_ts: float | None = None) -> bytes:
        """Export UTF-8 with BOM CSV of all customers & live module statuses (Excel-friendly)."""
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "شناسه مشتری",
                "نام",
                "نام خانوادگی",
                "شماره موبایل",
                "کدهای سیستم",
                "وضعیت کلی",
                "وضعیت ورود قطعه",
                "وضعیت برداشت قطعه",
                "وضعیت موجودی و آمار",
                "وضعیت پروژه‌ها",
                "وضعیت تنظیمات سرور",
                "تعداد کلید صادرشده",
                "آخرین صدور",
                "یادداشت",
            ]
        )
        status_map = {
            "active": "فعال",
            "expiring": "نزدیک به انقضا",
            "expired": "منقضی‌شده",
            "no_license": "بدون لایسنس",
        }
        for c in self.list_customers(now_ts=now_ts):
            ml = c.get("modulesLive") or {}
            writer.writerow(
                [
                    _safe_csv_cell(c.get("customerId", "")),
                    _safe_csv_cell(c.get("firstName", "")),
                    _safe_csv_cell(c.get("lastName", "")),
                    _safe_csv_cell(c.get("phone", "")),
                    _safe_csv_cell(" | ".join(c.get("hardwareIds") or [])),
                    _safe_csv_cell(status_map.get(str(c.get("overallStatus") or ""), "")),
                    _safe_csv_cell((ml.get("entry") or {}).get("text", "")),
                    _safe_csv_cell((ml.get("withdraw") or {}).get("text", "")),
                    _safe_csv_cell((ml.get("inventory") or {}).get("text", "")),
                    _safe_csv_cell((ml.get("projects") or {}).get("text", "")),
                    _safe_csv_cell((ml.get("server") or {}).get("text", "")),
                    c.get("issuedCount", 0),
                    _safe_csv_cell(c.get("lastIssuedIso", "")),
                    _safe_csv_cell(c.get("note", "")),
                ]
            )
        return ("\ufeff" + buf.getvalue()).encode("utf-8")

    def issue(
        self,
        *,
        hardware_id: str,
        holder: str = "",
        first_name: str = "",
        last_name: str = "",
        phone: str = "",
        note: str = "",
        customer_id: str = "",
        require_contact: bool = False,
        plan: str = "lifetime",
        days: int | None = None,
        modules: dict[str, dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        with self._lock:
            key_rec = self.ensure_master_key(sync_source=True)
            norm_hwid = normalize_hardware_id(hardware_id)

            fn = str(first_name or "").strip()[:80]
            ln = str(last_name or "").strip()[:80]
            raw_phone = str(phone or "").strip()

            customer_rec: dict[str, Any] | None = None
            if require_contact or (fn and ln and raw_phone):
                customer_rec = self.upsert_customer(
                    first_name=fn,
                    last_name=ln,
                    phone=raw_phone,
                    hardware_id=norm_hwid,
                    note=note,
                    customer_id=customer_id,
                    allow_clear_note=False,
                )

            derived_holder = f"{fn} {ln}".strip()
            clean_holder = str(holder or "").strip()[:120] or derived_holder or "کاربر رسمی"

            token = issue_license_token(
                private_seed_hex=key_rec["private_seed_hex"],
                hardware_id=norm_hwid,
                holder=clean_holder,
                plan=plan,
                days=days,
                modules=modules,
            )
            verified = verify_license_token(
                token,
                expected_hardware_id=norm_hwid,
                public_key_bytes=bytes.fromhex(key_rec["public_key_hex"]),
                check_expiry=False,
            )
            mod_summary = {
                m: {
                    "label": MODULE_LABELS_FA[m],
                    "plan": verified["modules"][m]["plan"],
                    "planLabel": verified["modules"][m]["planLabel"],
                    "daysTotal": verified["modules"][m]["daysTotal"],
                    "expiresAt": verified["modules"][m]["expiresAt"],
                }
                for m in LICENSE_MODULES
                if m in verified["modules"]
            }
            entry = {
                "licenseId": verified["licenseId"],
                "issuedIso": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                "customerId": customer_rec["customerId"] if customer_rec else "",
                "firstName": customer_rec["firstName"] if customer_rec else fn,
                "lastName": customer_rec["lastName"] if customer_rec else ln,
                "phone": customer_rec["phone"] if customer_rec else (normalize_customer_phone(raw_phone, required=False) if raw_phone else ""),
                "note": str(note or "").strip()[:400],
                "holder": verified["holder"],
                "hardwareId": verified["hardwareId"],
                "plan": verified["plan"],
                "planLabel": verified["planLabel"],
                "daysTotal": verified["daysTotal"],
                "expiresAt": verified["expiresAt"],
                "modules": mod_summary,
                "supportPhone": self.get_vendor_contact()["supportPhone"],
                "token": token,
            }
            history = self.list_history()
            history.insert(0, entry)
            _atomic_write_json(self.history_path, history[:2000])
            return entry

    @property
    def reset_history_path(self) -> Path:
        """فهرست جداگانهٔ کدهای بازنشانی رمز (با فهرست لایسنس‌های صادرشده قاطی نمی‌شود)."""
        return self.seller_dir / "password_resets.json"

    def list_reset_history(self) -> list[dict[str, Any]]:
        try:
            data = json.loads(self.reset_history_path.read_text(encoding="utf-8"))
        except Exception:
            return []
        return data if isinstance(data, list) else []

    def issue_password_reset(
        self,
        *,
        hardware_id: str,
        customer_id: str = "",
        ttl_hours: int = 24,
        now_ts: float | None = None,
    ) -> dict[str, Any]:
        """۶.۰۴: صدور کد بازنشانی رمز برای یک کد سیستم (فقط از پنل فروشنده).

        این کد فقط بازنشانی رمز عبور «مدیر اصلی» برنامه را مجاز می‌کند (رمز موقت تازه در خود برنامه به مشتری نشان داده می‌شود)؛ نه فعال‌سازی ماژول، نه تمدید.
        هر صدور در `password_resets.json` ثبت می‌شود تا سابقهٔ پشتیبانی گم نشود.
        """
        with self._lock:
            key_rec = self.ensure_master_key(sync_source=True)
            norm_hwid = normalize_hardware_id(hardware_id)
            ttl = int(ttl_hours) if ttl_hours else 24
            ttl = max(1, min(ttl, 24 * 30))
            start = int(now_ts if now_ts is not None else time.time())
            token = issue_password_reset_token(
                private_seed_hex=key_rec["private_seed_hex"],
                hardware_id=norm_hwid,
                issued_at=start,
                ttl_sec=ttl * 3600,
            )
            entry = {
                "kind": "pwd_reset",
                "customerId": str(customer_id or "").strip()[:64],
                "hardwareId": norm_hwid,
                "issuedIso": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                "issuedAt": start,
                "expiresAt": start + ttl * 3600,
                "ttlHours": ttl,
                "token": token,
            }
            history = self.list_reset_history()
            history.insert(0, entry)
            _atomic_write_json(self.reset_history_path, history[:1000])
            return entry

    def self_activate_this_pc(self, holder: str = "نسخهٔ اصلی فروشنده (مالک برنامه)") -> dict[str, Any]:
        hwid = compute_hardware_id()
        issued = self.issue(hardware_id=hwid, holder=holder, plan="lifetime", require_contact=False)
        SECURITY_GATE.reset_memory_state()
        status = SECURITY_GATE.activate_token(issued["token"], replace_all_modules=True)
        return {"issued": issued, "status": status}
