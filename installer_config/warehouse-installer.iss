; =============================================================================
; نسخه: 0.109
; فایل: installer_config/warehouse-installer.iss
; تهیه کننده: ------
; توضیح: اسکریپت ساخت اینستالر ویندوز با Inno Setup 6 — کاملاً آفلاین.
; فقط توسط tools/build_installer.bat اجرا می‌شود:
;   ISCC /DAppVersion=<نسخه> /DSourceDir=<پوشه release\HY-Warehouse-xxx> warehouse-installer.iss
; خروجی: release\HY-Warehouse-Setup-<نسخه>.exe
; نکته‌ها:
; - نصب بدون نیاز به ادمین (per-user) در %localappdata%\Programs\HY-Warehouse.
; - فایل‌های کاربر (server_config.secure.json، backups، uploads) داخل پوشه نصب
;   نیستند؛ ارتقا آن‌ها را بازنویسی یا حذف نمی‌کند.
; - AppId ثابت است تا نصب جدید، نصب قبلی را ارتقا دهد.
; =============================================================================
#define MyAppName "H&Y Warehouse"
#ifndef AppVersion
#define AppVersion "0.0"
#endif
#ifndef SourceDir
#define SourceDir "..\release\missing-build"
#endif

[Setup]
AppId={{3190e072-571c-4cc8-b7e9-152dfaf94057}
AppName={#MyAppName}
AppVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\HY-Warehouse
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
OutputDir=..\release
OutputBaseFilename=HY-Warehouse-Setup-{#AppVersion}
SetupIconFile=warehouse.ico
UninstallDisplayIcon=warehouse.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\HY-Warehouse.exe

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\H&Y Warehouse"; Filename: "{app}\HY-Warehouse.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\H&Y Warehouse"; Filename: "{app}\HY-Warehouse.exe"; WorkingDir: "{app}"

[Run]
Filename: "{app}\HY-Warehouse.exe"; Description: "H&Y Warehouse"; Flags: nowait postinstall skipifsilent
