"""Embedded customer-facing vendor contact & support channels for H&Y Warehouse.

HOW TO CUSTOMIZE BEFORE BUILDING the installer:
1. Visual method (recommended): Run `license_manager.bat` and open the tab
   «⚙️ کلید مادر و اطلاعات داخل EXE», edit your phone/Telegram/WhatsApp/Eitaa/hours/website,
   and click «ذخیره و همگام‌سازی برای ساخت EXE».
2. Direct file method: Edit `vendor_contact.json` in the project root with Notepad; running
   `installer/build_offline.bat` automatically syncs `vendor_contact.json` into this module
   before building `HY-Warehouse.exe`.
"""

from __future__ import annotations

VENDOR_CONTACT_INFO: dict[str, str] = {
    "supportPhone": "09126368924",
    "whatsapp": "",
    "telegram": "",
    "domesticMessenger": "",
    "supportHours": "",
    "website": "",
    "customNote": "",
}
