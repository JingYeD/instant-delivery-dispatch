param([int]$Port = 8000)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
$root = $PSScriptRoot
$deps = Join-Path $root ".pydeps"
$python = $null

if (Test-Path (Join-Path $deps "fastapi")) {
    # 本机已安装的最小运行依赖（.pydeps 不入库）
    $env:PYTHONPATH = "$deps;$root\src"
    $python = "python"
} elseif (Test-Path (Join-Path $root ".venv\Scripts\python.exe")) {
    $python = Join-Path $root ".venv\Scripts\python.exe"
    $env:PYTHONPATH = "$root\src"
} else {
    # 同伴电脑若已按 README 做过 pip install -e ".[dev]"（全局/用户环境），直接使用
    & python -c "import fastapi, uvicorn, yaml, pydantic" 2>$null
    if ($LASTEXITCODE -eq 0) {
        $env:PYTHONPATH = "$root\src"
        $python = "python"
    } else {
        Write-Host "尚未安装依赖。请在仓库根目录运行一次："
        Write-Host '  python -m pip install -e ".[dev]"'
        Write-Host "或（无管理员/临时目录受限时）："
        Write-Host '  python -m pip install --target .pydeps -r requirements.txt'
        exit 1
    }
}

Write-Host ""
Write-Host "  同城即时配送智能派单系统 · MVP 调度台" -ForegroundColor Cyan
Write-Host "  打开浏览器访问： http://127.0.0.1:$Port" -ForegroundColor Green
Write-Host "  操作：页面自动跑四策略对比；点策略卡再运行、点订单看理由、下方可导出/看历史" -ForegroundColor Cyan
Write-Host "  停止：在此终端按 Ctrl+C" -ForegroundColor DarkGray
Write-Host ""
$env:PYTHONUTF8 = "1"
& $python -m dispatch web --port $Port
