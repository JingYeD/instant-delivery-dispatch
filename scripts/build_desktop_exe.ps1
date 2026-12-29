param(
    [string]$Python = "python",
    [switch]$RebuildFrontend
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if ($RebuildFrontend) {
    Write-Host "Building Vue frontend..." -ForegroundColor Cyan
    Push-Location (Join-Path $root "frontend")
    try {
        pnpm install --frozen-lockfile
        pnpm build
    } finally {
        Pop-Location
    }
}

$index = Join-Path $root "src\dispatch\web\static\index.html"
if (-not (Test-Path -LiteralPath $index)) {
    throw "Vue build output not found: $index. Run 'pnpm build' in frontend/ first."
}

$pathParts = @()
foreach ($dir in @(".pydeps-exe", ".pydeps", "src")) {
    $full = Join-Path $root $dir
    if (Test-Path -LiteralPath $full) { $pathParts += $full }
}
if ($pathParts.Count -gt 0) {
    $env:PYTHONPATH = ($pathParts -join ";") + $(if ($env:PYTHONPATH) { ";" + $env:PYTHONPATH } else { "" })
}

& $Python -m PyInstaller --version | Out-Null
if ($LASTEXITCODE -ne 0) {
    throw "PyInstaller is not installed for '$Python'. Run: $Python -m pip install -e `".[exe]`""
}
& $Python -c "import webview" 2>$null
if ($LASTEXITCODE -ne 0) {
    throw "pywebview is not installed for '$Python'. Run: $Python -m pip install -e `".[exe]`" or $Python -m pip install pywebview==4.4.1"
}

& $Python -m PyInstaller `
    --noconfirm --clean --onefile --windowed `
    --name dispatch-desktop `
    --paths (Join-Path $root "src") `
    --collect-all uvicorn `
    --collect-all webview `
    --collect-all pythonnet `
    --collect-all clr_loader `
    --add-data "$root\src\dispatch\web\static;dispatch/web/static" `
    --add-data "$root\configs;configs" `
    --distpath (Join-Path $root "dist") `
    --workpath (Join-Path $root "build\pyinstaller-desktop") `
    --specpath (Join-Path $root "build") `
    (Join-Path $root "scripts\desktop_entry.py")

if ($LASTEXITCODE -ne 0) {
    throw "PyInstaller desktop build failed."
}

$exe = Join-Path $root "dist\dispatch-desktop.exe"
if (-not (Test-Path -LiteralPath $exe)) {
    throw "Build finished but output not found: $exe"
}
$size = [math]::Round((Get-Item -LiteralPath $exe).Length / 1MB, 1)
Write-Host "Built: $exe ($size MB)" -ForegroundColor Green
