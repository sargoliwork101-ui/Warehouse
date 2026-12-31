; =============================================================================
; نسخه: 0.2.11
; فایل: installer/warehouse-installer.iss
; تهیه کننده: ------
; توضیح: اسکریپت ساخت اینستالر ویندوز با Inno Setup 6 — کاملاً آفلاین.
; فقط توسط installer/build_installer.bat و installer/build_update.bat اجرا می‌شود:
;   ISCC /DAppVersion=<نسخه> /DSourceDir=<پوشه release\HY-Warehouse-xxx> warehouse-installer.iss
;   ISCC /DUpdateOnly=1 /DAppVersion=<نسخه> /DSourceDir=<پوشه release\HY-Warehouse-xxx> warehouse-installer.iss
; خروجی: release\HY-Warehouse-Setup-<نسخه>.exe  یا  release\HY-Warehouse-Update-<نسخه>.exe
; نکته‌ها:
; - نصب بدون نیاز به ادمین (per-user) در %localappdata%\Programs\HY-Warehouse.
; - فایل‌های کاربر (server_config.secure.json، backups، uploads) داخل پوشه نصب
;   نیستند؛ ارتقا آن‌ها را بازنویسی یا حذف نمی‌کند.
; - AppId ثابت است تا نصب جدید، نصب قبلی را ارتقا دهد.
; - اگر WebView2 Runtime روی مقصد نباشد، نصب‌کنندهٔ کامل همراه (webview2\) بی‌صدا و per-user نصبش می‌کند تا نصب کاملاً آفلاین بماند.
; - حذف‌کننده (Uninstall) صریحاً فعال است و میانبر «حذف H&Y Warehouse» در منوی شروع می‌سازد؛
;   هنگام حذف می‌پرسد داده‌ها (دیتابیس داخلی، پشتیبان‌ها، آپلودها، تنظیمات) هم پاک شوند یا بمانند (پیش‌فرض: بمانند).
; - حالت UpdateOnly فقط فایل‌های برنامه را جایگزین می‌کند؛ MySQL همراه و WebView2 روی مقصد دست‌نخورده می‌مانند
;   و اگر نسخهٔ کامل قبلاً نصب نشده باشد، آپدیت با پیام خطا متوقف می‌شود.
; =============================================================================
#define MyAppName "H&Y Warehouse"
; نسخه همیشه کامل نوشته می‌شود (X.Y.Z) و از بیرون با /DAppVersion=<نسخه> می‌آید؛
; مقدار پیش‌فرض فقط برای جلوگیری از شکستن کامپایل است و در بیلد واقعی استفاده نمی‌شود.
#ifndef AppVersion
#define AppVersion "0.0.0"
#endif
#ifndef SourceDir
#define SourceDir "..\release\missing-build"
#endif

[Setup]
AppId={{3190e072-571c-4cc8-b7e9-152dfaf94057}
AppName={#MyAppName}
AppVersion={#AppVersion}
AppVerName={#MyAppName} {#AppVersion}
VersionInfoVersion={#AppVersion}.0
VersionInfoProductVersion={#AppVersion}.0
VersionInfoDescription=H&Y Warehouse Setup {#AppVersion}
DefaultDirName={localappdata}\Programs\HY-Warehouse
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
OutputDir=..\release
#ifdef UpdateOnly
OutputBaseFilename=HY-Warehouse-Update-{#AppVersion}
#else
OutputBaseFilename=HY-Warehouse-Setup-{#AppVersion}
#endif
SetupIconFile=warehouse.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
Uninstallable=yes
UninstallDisplayName={#MyAppName}
UninstallDisplayIcon={app}\HY-Warehouse.exe

[Files]
#ifdef UpdateOnly
Source: "{#SourceDir}\*"; DestDir: "{app}"; Excludes: "\mysql\*, \webview2\*"; Flags: ignoreversion recursesubdirs createallsubdirs
#else
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
#endif

[Icons]
Name: "{autoprograms}\H&Y Warehouse"; Filename: "{app}\HY-Warehouse.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\H&Y Warehouse"; Filename: "{app}\HY-Warehouse.exe"; WorkingDir: "{app}"
Name: "{autoprograms}\حذف H&Y Warehouse"; Filename: "{uninstallexe}"; Comment: "حذف برنامهٔ H&Y Warehouse"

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

var
  DeleteUserData: Boolean;

function ExistingInstallDir: String;
var
  Dir: String;
begin
  // محل نصب قبلی با همان AppId ثابت؛ مسیرهای per-user و سیستمی (با و بدون ریدایرکت WOW64) بررسی می‌شوند.
  Result := '';
  if RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{3190e072-571c-4cc8-b7e9-152dfaf94057}_is1', 'InstallLocation', Dir) and (Dir <> '') then
    Result := Dir
  else if RegQueryStringValue(HKLM, 'SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\{3190e072-571c-4cc8-b7e9-152dfaf94057}_is1', 'InstallLocation', Dir) and (Dir <> '') then
    Result := Dir
  else if RegQueryStringValue(HKLM, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{3190e072-571c-4cc8-b7e9-152dfaf94057}_is1', 'InstallLocation', Dir) and (Dir <> '') then
    Result := Dir;
end;

function InitializeSetup: Boolean;
begin
  Result := True;
#ifdef UpdateOnly
  if (ExistingInstallDir = '') and not FileExists(ExpandConstant('{localappdata}\Programs\HY-Warehouse\HY-Warehouse.exe')) then begin
    MsgBox('نسخهٔ کامل H&Y Warehouse روی این سیستم نصب نیست.' + #13#10 + 'آپدیت افزایشی فقط روی نصب قبلی اجرا می‌شود؛ اول Setup کامل را نصب کنید.', mbError, MB_OK);
    Result := False;
  end;
#endif
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then begin
    // پیش‌فرض امن: فقط برنامه حذف شود؛ داده فقط با تأیید صریح کاربر پاک می‌شود.
    // در حذف بی‌صدا MsgBox دکمهٔ پیش‌فرض (خیر) را برمی‌گرداند و داده هرگز خودکار پاک نمی‌شود.
    DeleteUserData := False;
    if MsgBox('داده‌های برنامه هم کامل حذف شود؟' + #13#10#13#10 +
      'داده‌ها یعنی: دیتابیس داخلی، پشتیبان‌ها، آپلودها و تنظیمات اتصال.' + #13#10 +
      '«بله» = همه‌چیز از این سیستم پاک می‌شود (برگشت‌ناپذیر).' + #13#10 +
      '«خیر» = فقط برنامه حذف می‌شود و داده‌ها برای نصب مجدد بعدی باقی می‌مانند.', mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
      DeleteUserData := True;
  end else if CurUninstallStep = usPostUninstall then begin
    if DeleteUserData then begin
      DelTree(ExpandConstant('{localappdata}\HY-Warehouse'), True, True, True);
      DelTree(ExpandConstant('{app}\backups'), True, True, True);
      DelTree(ExpandConstant('{app}\uploads'), True, True, True);
      DeleteFile(ExpandConstant('{app}\server_config.secure.json'));
      DeleteFile(ExpandConstant('{app}\server_config.json'));
      DeleteFile(ExpandConstant('{app}\local_mysql.json'));
    end;
  end;
end;
