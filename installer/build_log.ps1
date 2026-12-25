[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Start', 'Run', 'Finish')]
    [string]$Mode,

    [string]$StepName = '',
    [string]$BatchPath = '',
    [int]$ExitCode = 0
)

$ErrorActionPreference = 'Continue'
$script:LogPath = $env:WAREHOUSE_BUILD_LOG

if ([string]::IsNullOrWhiteSpace($script:LogPath)) {
    [Console]::Error.WriteLine('WAREHOUSE_BUILD_LOG is not set.')
    exit 2
}

function Get-LogEncoding {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        if ($PSVersionTable.PSVersion.Major -ge 6) {
            return New-Object System.Text.UTF8Encoding($false)
        }
        return [System.Text.Encoding]::Unicode
    }

    $stream = [System.IO.File]::OpenRead($Path)
    try {
        $bom = New-Object byte[] 4
        $count = $stream.Read($bom, 0, 4)
    }
    finally {
        $stream.Dispose()
    }

    if ($count -ge 2 -and $bom[0] -eq 0xFF -and $bom[1] -eq 0xFE) {
        return [System.Text.Encoding]::Unicode
    }
    if ($count -ge 3 -and $bom[0] -eq 0xEF -and $bom[1] -eq 0xBB -and $bom[2] -eq 0xBF) {
        return New-Object System.Text.UTF8Encoding($true)
    }
    if ($count -ge 2 -and $bom[0] -eq 0xFE -and $bom[1] -eq 0xFF) {
        return [System.Text.Encoding]::BigEndianUnicode
    }
    return New-Object System.Text.UTF8Encoding($false)
}

function ConvertTo-PlainLine {
    param(
        [AllowNull()]
        $Item
    )

    if ($null -eq $Item) {
        return ''
    }
    # Convert PowerShell 5.1 stderr ErrorRecord (NativeCommandError) back to plain text
    # so normal INFO lines from PyInstaller are not painted red as fake exceptions.
    if ($Item -is [System.Management.Automation.ErrorRecord]) {
        if ($Item.TargetObject -is [string]) {
            return $Item.TargetObject
        }
        if ($Item.Exception -and -not [string]::IsNullOrEmpty($Item.Exception.Message)) {
            return $Item.Exception.Message
        }
        return $Item.ToString()
    }
    return [string]$Item
}

function Get-BuildLineColor {
    param(
        [AllowEmptyString()]
        [string]$Line
    )

    if ([string]::IsNullOrWhiteSpace($Line)) {
        return 'Gray'
    }

    # Phase headers and final status banners
    if ($Line -match '^===.*(BUILD SUCCESS|END exit=0\b)') {
        return 'Green'
    }
    if ($Line -match '^===.*(BUILD FAILED|END exit=[1-9]\d*)') {
        return 'Red'
    }
    if ($Line -match '^===') {
        return 'Cyan'
    }

    # Explicit successful milestones (bright Green)
    if ($Line -match 'completed successfully\.?$' -or
        $Line -match '^\s*\d+\s+INFO:\s+Build complete!' -or
        $Line -match '^Bundled portable MySQL\b' -or
        $Line -match '^Done:\s' -or
        $Line -match '^(Portable folder|Offline zip|Log saved beside|Everything builds and runs)\b' -or
        $Line -match '\u0646\u0648\u0634\u062a\u0647 \u0634\u062f' -or
        $Line -match '\u062a\u0627\u0632\u0647:') {
        return 'Green'
    }

    # Normal PyInstaller INFO lines MUST be checked before warning/error keywords
    # so lines like "Warnings written to ..." or "...client_error" stay Green.
    if ($Line -match '^\s*\d+\s+INFO:') {
        return 'Green'
    }

    # Routine pip checks that are already OK
    if ($Line -match '^Requirement already satisfied:') {
        return 'DarkGreen'
    }
    if ($Line -match '^(Looking in links:|Collecting |Using cached |Processing )') {
        return 'DarkGray'
    }

    # Real errors and failures ONLY (Red)
    if ($Line -match '^\[ERROR\]' -or
        $Line -match '^\[LOGGER ERROR\]' -or
        $Line -match '^Offline setup failed:' -or
        $Line -match '^(Build|Frontend build|Installer build) failed\.' -or
        $Line -match '\[WinError\s+\d+\]' -or
        $Line -match '^Traceback\s*\(most recent call last\):' -or
        $Line -match '^\s*\d+\s+(ERROR|CRITICAL|FATAL):' -or
        $Line -match '\b(not enough space on the disk|Access is denied|PermissionError|FAILED exit=[1-9]\d*)\b') {
        return 'Red'
    }

    # Real warnings (Yellow)
    if ($Line -match '^\[WARNING\]' -or
        $Line -match '^\s*\d+\s+WARNING:' -or
        $Line -match '^WARNING:' -or
        $Line -match '\b(not found|deprecated|version query failed|launcher query failed)\b') {
        return 'Yellow'
    }

    # Tool discovery and metadata
    if ($Line -match '^(Node path|Python launcher|Python path|Inno Setup compiler|Batch|Entry script|Working directory|Started|OS|Architecture|PowerShell|Log file):') {
        return 'Cyan'
    }
    if ($Line -match '^(v\d+\.\d+|Python\s+\d+\.\d+|\s*-V:)') {
        return 'Green'
    }

    # Indented path/list continuations
    if ($Line -match "^\s*\[?'?[A-Za-z]:\\") {
        return 'DarkGray'
    }

    return 'Gray'
}

$script:LogEncoding = Get-LogEncoding -Path $script:LogPath

function Write-BuildLine {
    param(
        [Parameter(Mandatory = $true)]
        [AllowEmptyString()]
        [string]$Message,

        [System.IO.StreamWriter]$Writer = $null
    )

    $color = Get-BuildLineColor -Line $Message
    Write-Host $Message -ForegroundColor $color

    if ($null -ne $Writer) {
        $Writer.WriteLine($Message)
    }
    else {
        [System.IO.File]::AppendAllText(
            $script:LogPath,
            $Message + [Environment]::NewLine,
            $script:LogEncoding
        )
    }
}

function Invoke-NativeQuery {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Executable,

        [Parameter(Mandatory = $true)]
        [string[]]$Arguments,

        [Parameter(Mandatory = $true)]
        [string]$FailurePrefix
    )

    try {
        & $Executable @Arguments 2>&1 | ForEach-Object {
            Write-BuildLine -Message (ConvertTo-PlainLine $_)
        }
    }
    catch {
        Write-BuildLine -Message ("{0}: {1}" -f $FailurePrefix, $_.Exception.Message)
    }
}

switch ($Mode) {
    'Start' {
        $header = @(
            '=== H&Y Warehouse build log ==='
            "Started: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
            "Entry script: $env:WAREHOUSE_BUILD_ENTRY"
            "Working directory: $env:WAREHOUSE_BUILD_ROOT"
            "OS: $([System.Environment]::OSVersion.VersionString)"
            "Architecture: $env:PROCESSOR_ARCHITECTURE"
            "PowerShell: $($PSVersionTable.PSVersion)"
            'Environment variables are not dumped to avoid exposing secrets.'
            ''
            '=== Tool discovery ==='
        )
        # Recreate the log file with the host PowerShell default encoding, then detect its BOM.
        $header | Tee-Object -FilePath $script:LogPath | Out-Null
        $script:LogEncoding = Get-LogEncoding -Path $script:LogPath
        Write-Host 'Build EXE and offline installer - Windows x64' -ForegroundColor Cyan
        Write-Host ("Log file: ""{0}""" -f $script:LogPath) -ForegroundColor Cyan
        foreach ($line in $header) {
            Write-Host $line -ForegroundColor (Get-BuildLineColor -Line $line)
        }

        $node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($node) {
            Write-BuildLine -Message ("Node path: {0}" -f $node.Source)
            Invoke-NativeQuery -Executable $node.Source -Arguments @('--version') -FailurePrefix 'Node version query failed'
        }
        else {
            Write-BuildLine -Message 'Node: not found in PATH; the committed compiled output may be used.'
        }

        $py = Get-Command py -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($py) {
            Write-BuildLine -Message ("Python launcher: {0}" -f $py.Source)
            Invoke-NativeQuery -Executable $py.Source -Arguments @('-0p') -FailurePrefix 'Python launcher query failed'
        }
        else {
            Write-BuildLine -Message 'Python launcher py: not found in PATH.'
        }

        $python = Get-Command python -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($python) {
            Write-BuildLine -Message ("Python path: {0}" -f $python.Source)
            Invoke-NativeQuery -Executable $python.Source -Arguments @('--version') -FailurePrefix 'Python version query failed'
        }
        else {
            Write-BuildLine -Message 'Python: not found in PATH.'
        }

        $iscc = Get-Command iscc -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        $isccPath = if ($iscc) { $iscc.Source } else { $null }
        if (-not $isccPath) {
            $candidates = @()
            if (${env:ProgramFiles(x86)}) {
                $candidates += Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'
            }
            if ($env:ProgramFiles) {
                $candidates += Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe'
            }
            $isccPath = $candidates |
                Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } |
                Select-Object -First 1
        }
        if ($isccPath) {
            Write-BuildLine -Message ("Inno Setup compiler: {0}" -f $isccPath)
        }
        else {
            Write-BuildLine -Message 'Inno Setup compiler: not found in PATH or standard install paths.'
        }
    }

    'Run' {
        if ([string]::IsNullOrWhiteSpace($BatchPath) -or
            -not (Test-Path -LiteralPath $BatchPath -PathType Leaf)) {
            Write-BuildLine -Message ("[ERROR] Build batch was not found: {0}" -f $BatchPath)
            exit 2
        }

        $started = Get-Date
        $timer = [System.Diagnostics.Stopwatch]::StartNew()
        $writer = $null
        $command = 'call "' + $BatchPath + '"'
        $code = 1
        $runError = $null

        try {
            $writer = New-Object System.IO.StreamWriter($script:LogPath, $true, $script:LogEncoding)
            $writer.AutoFlush = $true

            Write-BuildLine -Message '' -Writer $writer
            Write-BuildLine -Message ("=== {0} START {1} ===" -f $StepName, $started.ToString('o')) -Writer $writer
            Write-BuildLine -Message ("Batch: {0}" -f $BatchPath) -Writer $writer

            & $env:ComSpec /d /c $command 2>&1 | ForEach-Object {
                $plain = ConvertTo-PlainLine $_
                Write-BuildLine -Message $plain -Writer $writer
            }
            if ($null -ne $LASTEXITCODE) {
                $code = [int]$LASTEXITCODE
            }
        }
        catch {
            $runError = $_.Exception.Message
        }
        finally {
            $timer.Stop()
            if ($runError) {
                try {
                    Write-BuildLine -Message ("[LOGGER ERROR] {0}" -f $runError) -Writer $writer
                }
                catch {
                    Write-Host ("[LOGGER ERROR] {0}" -f $runError) -ForegroundColor Red
                }
                $code = 1
            }

            $footer = ("=== {0} END exit={1} elapsed={2:N2}s ===" -f $StepName, $code, $timer.Elapsed.TotalSeconds)
            try {
                Write-BuildLine -Message $footer -Writer $writer
            }
            catch {
                $fallbackColor = if ($code -eq 0) { 'Green' } else { 'Red' }
                Write-Host $footer -ForegroundColor $fallbackColor
                $code = 1
            }

            if ($null -ne $writer) {
                $writer.Dispose()
            }
        }
        exit $code
    }

    'Finish' {
        $state = if ($ExitCode -eq 0) { 'SUCCESS' } else { 'FAILED' }
        Write-BuildLine -Message ("=== BUILD {0} exit={1} ended={2} ===" -f $state, $ExitCode, (Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz'))
        Write-Host ''
        if ($ExitCode -eq 0) {
            Write-Host 'Done: release\HY-Warehouse-Setup-*.exe plus the portable folder and zip.' -ForegroundColor Green
            Write-Host ("Log saved beside this script: ""{0}""" -f $script:LogPath) -ForegroundColor Green
            Write-Host 'Everything builds and runs fully offline. MySQL server is separate.' -ForegroundColor Cyan
        }
        else {
            Write-Host ("[ERROR] Build failed with exit code {0}." -f $ExitCode) -ForegroundColor Red
            Write-Host ("Send this log for diagnosis: ""{0}""" -f $script:LogPath) -ForegroundColor Yellow
        }
    }
}

exit 0
