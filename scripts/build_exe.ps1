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

# Prefer the repository-local dependency folders when present.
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
    throw "PyInstaller is not installed for '$Python'. Run: $Python -m pip install -e `".[exe]`" or $Python -m pip install pyinstaller"
}

& $Python -m PyInstaller `
    --noconfirm --clean --onefile `
    --name dispatch-web `
    --paths (Join-Path $root "src") `
    --collect-all uvicorn `
    --add-data "$root\src\dispatch\web\static;dispatch/web/static" `
    --add-data "$root\configs;configs" `
    --distpath (Join-Path $root "dist") `
    --workpath (Join-Path $root "build\pyinstaller") `
    --specpath (Join-Path $root "build") `
    (Join-Path $root "scripts\exe_entry.py")

if ($LASTEXITCODE -ne 0) {
    throw "PyInstaller build failed."
}

$exe = Join-Path $root "dist\dispatch-web.exe"
if (-not (Test-Path -LiteralPath $exe)) {
    throw "Build finished but output not found: $exe"
}
$size = [math]::Round((Get-Item -LiteralPath $exe).Length / 1MB, 1)
Write-Host "Built: $exe ($size MB)" -ForegroundColor Green
