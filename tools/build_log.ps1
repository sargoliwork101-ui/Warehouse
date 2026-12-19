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

function Write-Logged {
    param(
        [Parameter(Mandatory = $true)]
        [AllowEmptyString()]
        [string]$Message
    )

    Write-Output $Message | Tee-Object -FilePath $script:LogPath -Append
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
        $header | Tee-Object -FilePath $script:LogPath

        $node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($node) {
            Write-Logged ("Node path: {0}" -f $node.Source)
            try {
                & $node.Source --version 2>&1 | Tee-Object -FilePath $script:LogPath -Append
            }
            catch {
                Write-Logged ("Node version query failed: {0}" -f $_.Exception.Message)
            }
        }
        else {
            Write-Logged 'Node: not found in PATH; the committed compiled output may be used.'
        }

        $py = Get-Command py -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($py) {
            Write-Logged ("Python launcher: {0}" -f $py.Source)
            try {
                & $py.Source -0p 2>&1 | Tee-Object -FilePath $script:LogPath -Append
            }
            catch {
                Write-Logged ("Python launcher query failed: {0}" -f $_.Exception.Message)
            }
        }
        else {
            Write-Logged 'Python launcher py: not found in PATH.'
        }

        $python = Get-Command python -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($python) {
            Write-Logged ("Python path: {0}" -f $python.Source)
            try {
                & $python.Source --version 2>&1 | Tee-Object -FilePath $script:LogPath -Append
            }
            catch {
                Write-Logged ("Python version query failed: {0}" -f $_.Exception.Message)
            }
        }
        else {
            Write-Logged 'Python: not found in PATH.'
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
            Write-Logged ("Inno Setup compiler: {0}" -f $isccPath)
        }
        else {
            Write-Logged 'Inno Setup compiler: not found in PATH or standard install paths.'
        }
    }

    'Run' {
        if ([string]::IsNullOrWhiteSpace($BatchPath) -or
            -not (Test-Path -LiteralPath $BatchPath -PathType Leaf)) {
            Write-Logged ("[ERROR] Build batch was not found: {0}" -f $BatchPath)
            exit 2
        }

        $started = Get-Date
        $timer = [System.Diagnostics.Stopwatch]::StartNew()
        Write-Logged ''
        Write-Logged ("=== {0} START {1} ===" -f $StepName, $started.ToString('o'))
        Write-Logged ("Batch: {0}" -f $BatchPath)

        $command = 'call "' + $BatchPath + '"'
        $code = 1
        $runError = $null
        try {
            & $env:ComSpec /d /c $command 2>&1 |
                Tee-Object -FilePath $script:LogPath -Append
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
                    Write-Logged ("[LOGGER ERROR] {0}" -f $runError)
                }
                catch {
                    Write-Host ("[LOGGER ERROR] {0}" -f $runError)
                }
                $code = 1
            }

            $footer = ("=== {0} END exit={1} elapsed={2:N2}s ===" -f $StepName, $code, $timer.Elapsed.TotalSeconds)
            try {
                Write-Logged $footer
            }
            catch {
                Write-Host $footer
                $code = 1
            }
        }
        exit $code
    }

    'Finish' {
        $state = if ($ExitCode -eq 0) { 'SUCCESS' } else { 'FAILED' }
        Write-Logged ("=== BUILD {0} exit={1} ended={2} ===" -f $state, $ExitCode, (Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz'))
    }
}

exit 0
