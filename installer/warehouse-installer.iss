; =============================================================================
; نسخه: 0.151
; فایل: installer/warehouse-installer.iss
; تهیه کننده: ------
; توضیح: اسکریپت ساخت اینستالر ویندوز با Inno Setup 6 — کاملاً آفلاین.
; فقط توسط installer/build_installer.bat اجرا می‌شود:
;   ISCC /DAppVersion=<نسخه> /DSourceDir=<پوشه release\HY-Warehouse-xxx> warehouse-installer.iss
; خروجی: release\HY-Warehouse-Setup-<نسخه>.exe
; نکته‌ها:
; - نصب بدون نیاز به ادمین (per-user) در %localappdata%\Programs\HY-Warehouse.
; - فایل‌های کاربر (server_config.secure.json، backups، uploads) داخل پوشه نصب
;   نیستند؛ ارتقا آن‌ها را بازنویسی یا حذف نمی‌کند.
; - AppId ثابت است تا نصب جدید، نصب قبلی را ارتقا دهد.
; - اگر WebView2 Runtime روی مقصد نباشد، نصب‌کنندهٔ کامل همراه (webview2\) بی‌صدا و per-user نصبش می‌کند تا نصب کاملاً آفلاین بماند.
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
Filename: "{app}\webview2\MicrosoftEdgeWebView2RuntimeInstallerX64.exe"; Parameters: "/silent /install"; StatusMsg: "در حال نصب WebView2 (کاملاً آفلاین)..."; Flags: waituntilterminated skipifdoesntexist; Check: not IsWebView2Installed
Filename: "{app}\HY-Warehouse.exe"; Description: "H&Y Warehouse"; Flags: nowait postinstall skipifsilent

[Code]
function IsWebView2Installed(): Boolean;
var
  Version: String;
begin
  // روش رسمی مایکروسافت: مقدار pv در کلید EdgeUpdate؛ نصب سیستمی در WOW6432Node و نصب کاربری در HKCU.
  Result := RegQueryStringValue(HKLM, 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
  if not Result then
    Result := RegQueryStringValue(HKCU, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
end;
