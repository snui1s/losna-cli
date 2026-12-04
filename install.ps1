# Losna CLI Installer for Windows
# Usage: irm https://raw.githubusercontent.com/snui1s/losna-cli/main/install.ps1 | iex

$ErrorActionPreference = "Stop"
$INSTALL_DIR = Join-Path $env:USERPROFILE ".losna"
$BIN_DIR = Join-Path $INSTALL_DIR "bin"
$REPO_URL = "https://github.com/snui1s/losna-cli.git"
$ORIGINAL_DIR = (Get-Location).Path

Write-Host ""
Write-Host "  Losna CLI Installer" -ForegroundColor Yellow
Write-Host "  ===================" -ForegroundColor Yellow
Write-Host ""

# --- Check prerequisites ---
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "  [ERROR] git is required. Install from https://git-scm.com" -ForegroundColor Red
    exit 1
}

# Find a working Python 3.10+. Skips the Microsoft Store alias stub, which
# exists on PATH but fails when run.
$pythonCmd = $null
$pythonArgs = @()
$candidates = @(
    @{ Cmd = "py";      Args = @("-3") },
    @{ Cmd = "python";  Args = @() },
    @{ Cmd = "python3"; Args = @() }
)
foreach ($c in $candidates) {
    $found = Get-Command $c.Cmd -ErrorAction SilentlyContinue
    if (-not $found) { continue }
    try {
        $ok = & $c.Cmd @($c.Args) -c "import sys; print(int(sys.version_info >= (3, 10)))" 2>$null
        if ($LASTEXITCODE -eq 0 -and "$ok".Trim() -eq "1") {
            $pythonCmd = $c.Cmd
            $pythonArgs = $c.Args
            break
        }
    } catch { }
}

if (-not $pythonCmd) {
    Write-Host "  [ERROR] Python 3.10+ is required (the Microsoft Store 'python' shortcut does not count)." -ForegroundColor Red
    Write-Host "          Install from https://python.org and tick 'Add python.exe to PATH'." -ForegroundColor Red
    exit 1
}

# --- Clone or update ---
if (Test-Path (Join-Path $INSTALL_DIR ".git")) {
    Write-Host "  [1/4] Updating repository..." -ForegroundColor Cyan
    Set-Location $INSTALL_DIR
    git pull --quiet
    Set-Location $ORIGINAL_DIR
} else {
    if (Test-Path $INSTALL_DIR) { Remove-Item -Recurse -Force $INSTALL_DIR }
    Write-Host "  [1/4] Cloning repository..." -ForegroundColor Cyan
    git clone --quiet $REPO_URL $INSTALL_DIR
}

# --- Create venv ---
Write-Host "  [2/4] Creating virtual environment..." -ForegroundColor Cyan
& $pythonCmd @pythonArgs -m venv (Join-Path $INSTALL_DIR ".venv")
if ($LASTEXITCODE -ne 0) {
    Write-Host "  [ERROR] Failed to create virtual environment." -ForegroundColor Red
    exit 1
}

# --- Ensure pip exists and install package ---
Write-Host "  [3/4] Installing dependencies..." -ForegroundColor Cyan
$venvPython = Join-Path $INSTALL_DIR ".venv\Scripts\python.exe"
& $venvPython -m ensurepip --upgrade 2>$null
& $venvPython -m pip install --quiet -e $INSTALL_DIR
if ($LASTEXITCODE -ne 0) {
    Write-Host "  [ERROR] pip install failed." -ForegroundColor Red
    exit 1
}

# --- Create wrapper command & add to PATH ---
Write-Host "  [4/4] Creating losna command..." -ForegroundColor Cyan
New-Item -ItemType Directory -Path $BIN_DIR -Force | Out-Null

$wrapper = @"
@echo off
"%USERPROFILE%\.losna\.venv\Scripts\losna.exe" %*
"@
Set-Content -Path (Join-Path $BIN_DIR "losna.cmd") -Value $wrapper -Encoding ASCII

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($userPath -notlike "*$BIN_DIR*") {
    [Environment]::SetEnvironmentVariable("Path", "$userPath;$BIN_DIR", "User")
    $env:Path = "$env:Path;$BIN_DIR"
}

Write-Host ""
Write-Host "  Losna CLI installed successfully!" -ForegroundColor Green
Write-Host "  Restart your terminal, then type 'losna' to start." -ForegroundColor Yellow
Write-Host ""
