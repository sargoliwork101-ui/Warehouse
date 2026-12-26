#!/usr/bin/env python3
#!/usr/bin/env python3
"""Seller-Only 256-Byte Master Vault, Customer CRM & Offline Modular License Generator.

SECURITY ARCHITECTURE (v4.17):
- Keep this tool ONLY on the seller's computer. It is intentionally excluded from
  customer installer builds (فهرست صریح SOURCE_FILES در `offline_setup.py` آن را وارد EXE نمی‌کند).
- Your 256-byte (2048-bit) Master Root Secret + derived Ed25519 private signing seed,
  customer directory (`seller_customers.json`), and issued history (`issued_licenses.json`)
  are stored OUTSIDE this Git repository in:
  `~/.hy-warehouse-seller/`
- Only the 32-byte PUBLIC verification key is synced into `server/core/_public_key.py`
  (and compiled into the HY-Warehouse executable), so a customer cannot forge a license
  key for the *unmodified* app on any PC. A determined owner can still patch their local
  `.exe` (its embedded public key / verifier lives on their machine), so offline licensing
  stops key sharing and casual tampering — it cannot stop a skilled reverse engineer.
"""

from __future__ import annotations

import argparse
import contextlib
import ctypes
import ctypes.wintypes  # noqa: F401  (برای `_start_parent_watcher`)
import json
import os
import secrets
import sys
import threading
import time
import webbrowser
from http.server import ThreadingHTTPServer
from pathlib import Path
from typing import Any

# وقتی این فایل با مسیر مستقیم اجرا می‌شود (`start_license_manager.bat`) ریشهٔ
# python_app باید روی sys.path باشد تا `comic_studio` و `license_tool` پیدا شوند.
if str(Path(__file__).resolve().parent.parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# --- صادر کردن دوبارهٔ همهٔ نام‌های ماژول‌های تقسیم‌شده (۵.۴۱) ------------------
# تست‌ها و `offline_packaging` از همین ماژول ایمپورت می‌کنند؛ این بلوک سطح قبلی را
# دست‌نخورده نگه می‌دارد.
from license_tool.manager_config import (  # noqa: F401
    APP_DIR,
    _LICENSE_TOOL_DIR,
    APP_VERSION,
    PUBLIC_KEY_MODULE_PATH,
    VENDOR_CONFIG_PY_PATH,
    VENDOR_CONTACT_JSON_PATH,
    MASTER_SECRET_BYTES,
    CUSTOM_MASTER_PBKDF2_ITERS,
    _DIGIT_TRANS,
    _FA_DIGITS,
    _PUBLIC_KEY_MODULE_TEMPLATE,
    _STATIC_ASSETS_DIR,
)
from license_tool.manager_vault import (  # noqa: F401
    SellerKeyLostError,
    derive_ed25519_seed_from_master_256b,
    derive_master_256b_from_user_input,
    _atomic_write_json,
    _atomic_write_bytes,
    _atomic_write_text,
    _safe_csv_cell,
    normalize_customer_phone,
    default_seller_dir,
    SellerVault,
)
from license_tool.manager_panel import (  # noqa: F401
    _PANEL_HTML,
    PanelPresence,
    build_seller_panel_handler,
)

from server.core.license_guard import (  # noqa: E402,F401
    LICENSE_MODULES,
    LICENSE_PACKAGES,
    MODULE_LABELS_FA,
    expand_license_packages,
    VENDOR_CONTACT_KEYS,
    LicenseError,
    SECURITY_GATE,
    compute_hardware_id,
    ed25519_public_key,
    get_vendor_contact_info,
    issue_license_token,
    normalize_hardware_id,
    normalize_vendor_contact_dict,
    plan_label_fa,
    verify_license_token,
)


def parse_modules_cli_spec(spec: str) -> dict[str, dict[str, Any]]:
    """Parse CLI `--modules-spec` like `core=lifetime,projects=30,server=off` (package or single module)."""
    out: dict[str, dict[str, Any]] = {}
    for chunk in str(spec or "").split(","):
        part = chunk.strip()
        if not part:
            continue
        if "=" not in part:
            raise ValueError(f"فرمت نامعتبر در تعریف ماژول: {part!r} (نمونه: entry=lifetime,withdraw=30)")
        mod_raw, val_raw = part.split("=", 1)
        mod_id = mod_raw.strip().lower()
        val = val_raw.strip().lower()
        if mod_id not in LICENSE_MODULES and mod_id not in LICENSE_PACKAGES:
            raise ValueError(
                f"نام ماژول/بسته نامعتبر است: {mod_id!r} (مجاز: بسته‌های core, projects, server"
                " یا ماژول‌های entry, withdraw, inventory, projects, server)")
        if val in {"off", "none", "0", "false", "disabled"}:
            continue
        if val in {"lifetime", "perm", "permanent", "forever"}:
            out[mod_id] = {"plan": "lifetime"}
        elif val.startswith("trial:"):
            days = int(val.split(":", 1)[1])
            out[mod_id] = {"plan": "trial", "days": days}
        else:
            cleaned_days = val.removesuffix("d").strip()
            days = int(cleaned_days)
            out[mod_id] = {"plan": "subscription", "days": days}
    out = expand_license_packages(out)
    if not out:
        raise ValueError("حداقل یکی از ماژول‌ها باید در کلید لایسنس فعال باشد.")
    return out














def _start_parent_watcher(server: ThreadingHTTPServer, shutdown_holder: dict[str, bool]) -> None:
    """Stop the seller panel when the process that launched it exits on Windows."""
    if os.name != "nt":
        return
    try:
        kernel32 = ctypes.windll.kernel32  # type: ignore[attr-defined]
        ntdll = ctypes.windll.ntdll  # type: ignore[attr-defined]
    except Exception as exc:
        raise RuntimeError("پایش پنجرهٔ فروشنده در ویندوز در دسترس نیست؛ برای جلوگیری از باقی‌ماندن پنل، اجرا متوقف شد.") from exc

    SYNCHRONIZE = 0x00100000
    PROC_Q_LIMITED = 0x1000

    class _PROCESS_BASIC_INFORMATION(ctypes.Structure):
        _fields_ = [
            ("Reserved1", ctypes.c_void_p),
            ("PebBaseAddress", ctypes.c_void_p),
            ("Reserved2", ctypes.c_void_p * 2),
            ("UniqueProcessId", ctypes.c_void_p),
            ("InheritedFromUniqueProcessId", ctypes.c_void_p),
        ]

    def _set_signature(function: Any, argtypes: list[Any], restype: Any) -> None:
        # ctypes DLL function pointers accept prototypes; Python fakes used by
        # tests do not, so leave those callables untouched.
        with contextlib.suppress(AttributeError, TypeError):
            function.argtypes = argtypes
            function.restype = restype

    wintypes = ctypes.wintypes
    open_process = kernel32.OpenProcess
    close_handle = kernel32.CloseHandle
    query_process = ntdll.NtQueryInformationProcess
    wait_for_single_object = kernel32.WaitForSingleObject
    _set_signature(open_process, [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD], wintypes.HANDLE)
    _set_signature(close_handle, [wintypes.HANDLE], wintypes.BOOL)
    _set_signature(
        query_process,
        [wintypes.HANDLE, wintypes.DWORD, ctypes.c_void_p, wintypes.ULONG, ctypes.POINTER(wintypes.ULONG)],
        wintypes.LONG,
    )
    _set_signature(wait_for_single_object, [wintypes.HANDLE, wintypes.DWORD], wintypes.DWORD)

    def _parent_pid(pid: int) -> int:
        handle = open_process(PROC_Q_LIMITED, False, pid)
        if not handle:
            return -1
        try:
            info = _PROCESS_BASIC_INFORMATION()
            out_len = wintypes.ULONG(0)
            status = query_process(
                handle, 0, ctypes.byref(info), ctypes.sizeof(info), ctypes.byref(out_len)
            )
            if status == 0 and info.InheritedFromUniqueProcessId:
                return int(info.InheritedFromUniqueProcessId)
        finally:
            close_handle(handle)
        return -1

    # Watch the direct launcher (usually cmd.exe / PowerShell), not the root
    # ancestor chain. Walking until the chain ends returns from this function
    # before the watcher thread is created, which leaves the HTTP server alive.
    parent_pid = _parent_pid(os.getpid())
    if parent_pid <= 0 or parent_pid == os.getpid():
        raise RuntimeError("فرایند اجراکنندهٔ پنل فروشنده پیدا نشد؛ برای جلوگیری از باقی‌ماندن پنل، اجرا متوقف شد.")
    parent_handle = open_process(SYNCHRONIZE, False, parent_pid)
    if not parent_handle:
        raise RuntimeError("دسترسی پایش فرایند اجراکنندهٔ پنل فروشنده ممکن نیست؛ اجرا متوقف شد.")

    def _watch_loop() -> None:
        try:
            while True:
                wait_result = wait_for_single_object(parent_handle, 1000)
                if wait_result == 0x00000102:  # WAIT_TIMEOUT: launcher still exists
                    continue
                shutdown_holder["requested"] = True
                with contextlib.suppress(Exception):
                    server.shutdown()
                return
        finally:
            with contextlib.suppress(Exception):
                kernel32.CloseHandle(parent_handle)

    try:
        watcher = threading.Thread(target=_watch_loop, name="seller-panel-parent-watch", daemon=True)
        watcher.start()
    except Exception:
        with contextlib.suppress(Exception):
            kernel32.CloseHandle(parent_handle)
        raise


def run_seller_panel(vault: SellerVault, *, open_browser: bool = True) -> None:
    try:
        key_info = vault.ensure_master_key(sync_source=True, allow_create=True)
    except SellerKeyLostError as exc:
        # v4.43: a brand-new seller has NO master key yet and no issued history,
        # so there is nothing to lose; start the panel with a fresh key instead
        # of leaving it empty.  (The warning path remains for the *lost-key* case
        # where the vault previously existed but the backup was removed.)
        try:
            vault.ensure_master_key(sync_source=True, allow_create=True)
            key_info = {"fingerprint": vault.fingerprint}
        except SellerKeyLostError:
            print("=" * 72)
            print("  H&Y Warehouse — پنل فروشنده")
            print(f"  ⚠ {exc}")
            print("  پنل باز می‌شود تا بتوانید از بخش «بازیابی کلید» فایل پشتیبان را برگردانید.")
            print("=" * 72)
            key_info = {"fingerprint": "—"}
    panel_secret = secrets.token_urlsafe(24)
    shutdown_holder: dict[str, bool] = {"requested": False, "empty": False}

    def _stop_when_last_tab_closes() -> None:
        """The panel page closed its last tab (or the browser quit): stop this server."""
        shutdown_holder["empty"] = True
        shutdown_holder["requested"] = True
        with contextlib.suppress(Exception):
            server.shutdown()

    presence = PanelPresence(_stop_when_last_tab_closes)
    handler_cls = build_seller_panel_handler(vault, panel_secret, presence)
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler_cls)
    port = int(server.server_address[1])
    url = f"http://127.0.0.1:{port}/?secret={panel_secret}"
    print("=" * 72)
    print("  H&Y Warehouse — پنل مدرن مدیریت مشتریان و صدور لایسنس (فروشنده)")
    print(f"  شناسهٔ کلید مادر ۲۵۶ بایتی + Ed25519 شما: {key_info['fingerprint']}")
    print(f"  مسیر خصوصی گاوصندوق فروشنده: {vault.seller_dir}")
    print(f"  نسخهٔ پشتیبان کلید مادر: {vault.master_key_backup_path}")
    print(f"  آدرس پنل محلی: {url}")
    print("  برای بستن پنل، تب مرورگر را ببندید یا کلیدهای Ctrl+C را بزنید یا این پنجره را ببندید.")
    print("=" * 72)
    if open_browser:
        with contextlib.suppress(Exception):
            webbrowser.open(url)

    try:
        _start_parent_watcher(server, shutdown_holder)
    except Exception:
        # If the Windows parent watcher cannot be installed, do not leave a
        # local server running that could outlive its seller console.
        server.server_close()
        raise

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nپنل فروشنده بسته شد.")
    finally:
        server.server_close()
        if shutdown_holder.get("empty"):
            print("\n[notice] تب مرورگر پنل بسته شد؛ سرور محلی و برنامهٔ پایتون هم پایان یافتند.")
        elif shutdown_holder.get("requested"):
            print("\n[notice] پنجرهٔ پنل توسط کاربر بسته شد؛ برنامهٔ زمینهٔ لایسنس هم پایان یافت.")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="H&Y Warehouse Seller Modular License Generator & CRM")
    parser.add_argument("--seller-dir", default="", help="Optional custom seller key vault directory")
    parser.add_argument("--init-seller", action="store_true", help="Create/sync seller master key and exit")
    parser.add_argument("--set-master-key", default="", help="Set your own custom Master Key (passphrase or 512-char hex)")
    parser.add_argument("--sync-before-build", action="store_true", help="Sync public key & vendor_contact.json into source before EXE build")
    parser.add_argument("--self-activate", action="store_true", help="Issue & activate lifetime license on this PC")
    parser.add_argument("--issue", action="store_true", help="Issue a customer license key via CLI")
    parser.add_argument("--hwid", default="", help="Customer System Code (CS4-XXXX-XXXX-XXXX-XXXX)")
    parser.add_argument("--first-name", default="", help="Customer first name")
    parser.add_argument("--last-name", default="", help="Customer last name")
    parser.add_argument("--phone", default="", help="Customer mobile phone")
    parser.add_argument("--note", default="", help="Optional seller note")
    parser.add_argument("--holder", default="", help="Customer full name or order reference")
    parser.add_argument("--plan", choices=["lifetime", "subscription", "trial"], default="lifetime")
    parser.add_argument("--days", type=int, default=None, help="Validity in days for uniform subscription/trial")
    parser.add_argument(
        "--modules-spec",
        default="",
        help="Per-package/module spec, e.g. core=lifetime,projects=30,server=off",
    )
    parser.add_argument("--json", action="store_true", help="Print CLI output as JSON")
    parser.add_argument("--no-browser", action="store_true", help="Start panel without auto-opening browser")
    args = parser.parse_args(argv)

    vault = SellerVault(seller_dir=Path(args.seller_dir) if args.seller_dir else None)

    if args.set_master_key.strip():
        rec = vault.set_custom_master_key(args.set_master_key, sync_source=True)
        if args.json:
            print(json.dumps({"fingerprint": rec["fingerprint"], "publicKeyHex": rec["public_key_hex"], "inputMode": rec["input_mode"]}))
        else:
            print(f"[Seller Vault] Custom 256B Master Key saved & synced ({rec['fingerprint']}).")
        return 0

    if args.sync_before_build:
        synced = vault.sync_all_before_exe_build()
        if args.json:
            print(json.dumps({"fingerprint": synced["key"]["fingerprint"], "vendorContact": synced["vendorContact"]}, ensure_ascii=False))
        else:
            print(f"[Synced] Master Key ({synced['key']['fingerprint']}) + Vendor Contact ({synced['vendorContact']['supportPhone']})")
        return 0

    if args.init_seller:
        info = vault.ensure_master_key(sync_source=True)
        if args.json:
            print(
                json.dumps(
                    {
                        "fingerprint": info["fingerprint"],
                        "publicKeyHex": info["public_key_hex"],
                        "masterSecretBytes": info["master_secret_bytes"],
                    }
                )
            )
        else:
            print(f"[Seller Vault] 256B Master key ready ({info['fingerprint']}); public key synced.")
        return 0

    if args.self_activate:
        result = vault.self_activate_this_pc(holder=args.holder or "نسخهٔ اصلی فروشنده")
        if args.json:
            print(json.dumps(result, ensure_ascii=False))
        else:
            print(f"[Activated] Hardware ID: {result['issued']['hardwareId']}")
            print(f"[Activated] Plan: {plan_label_fa('lifetime')}")
        return 0

    if args.issue:
        if not args.hwid:
            parser.error("--issue requires --hwid CS4-XXXX-XXXX-XXXX-XXXX")
        mods = parse_modules_cli_spec(args.modules_spec) if args.modules_spec.strip() else None
        has_contact = bool(args.first_name.strip() or args.last_name.strip() or args.phone.strip())
        issued = vault.issue(
            hardware_id=args.hwid,
            holder=args.holder or "کاربر رسمی",
            first_name=args.first_name,
            last_name=args.last_name,
            phone=args.phone,
            note=args.note,
            require_contact=has_contact,
            plan=args.plan,
            days=args.days,
            modules=mods,
        )
        if args.json:
            print(json.dumps(issued, ensure_ascii=False))
        else:
            print(issued["token"])
        return 0

    run_seller_panel(vault, open_browser=not args.no_browser)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
