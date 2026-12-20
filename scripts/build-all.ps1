<#
.SYNOPSIS
    MetaOrder 一键发布脚本：编译整个解决方案 → 发布 5 个服务 → 构建 Web → 可选打包

.DESCRIPTION
    等价于手工执行下面这些命令，只是合成一条：
        dotnet build  src\...\AuthService.csproj -c Release
        dotnet publish src\...\AuthService.csproj -c Release -o publish\AuthService
        ... SystemService / ErpService / MesService / WebGateway
        npm run build (Web)  → 复制到 publish\web
    产物全部落到 <项目根>\publish\

.PARAMETER SkipWeb
    跳过 Web 前端构建（只发后端）

.PARAMETER Zip
    发布完成后打一个带日期的 zip

.EXAMPLE
    .\scripts\build-all.ps1
    .\scripts\build-all.ps1 -SkipWeb
    .\scripts\build-all.ps1 -Zip
#>
[CmdletBinding()]
param(
    [switch]$SkipWeb,
    [switch]$Zip
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'publish'

$projects = @(
    @{ Name = 'AuthService';   Path = 'src\Services\AuthService\AuthService.csproj' },
    @{ Name = 'SystemService'; Path = 'src\Services\SystemService\SystemService.csproj' },
    @{ Name = 'ErpService';    Path = 'src\Services\ErpService\ErpService.csproj' },
    @{ Name = 'MesService';    Path = 'src\Services\MesService\MesService.csproj' },
    @{ Name = 'WebGateway';    Path = 'src\WebGateway\WebGateway.csproj' }
)

Write-Host "== 项目根: $root" -ForegroundColor Cyan
if (-not (Test-Path $out)) { New-Item -ItemType Directory -Path $out | Out-Null }

# ---------- 1. 编译整个解决方案（快速暴露语法/引用错误） ----------
Write-Host "`n== [1/4] 编译解决方案 (Release)" -ForegroundColor Cyan
foreach ($p in $projects) {
    dotnet build (Join-Path $root $p.Path) -c Release --nologo | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "编译失败: $($p.Name)" }
    Write-Host "   ✓ $($p.Name)"
}

# ---------- 2. 发布 5 个服务 ----------
Write-Host "`n== [2/4] 发布服务到 publish\" -ForegroundColor Cyan
foreach ($p in $projects) {
    $target = Join-Path $out $p.Name
    if (Test-Path $target) { Remove-Item -LiteralPath $target -Recurse -Force }
    dotnet publish (Join-Path $root $p.Path) -c Release -o $target --nologo | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "发布失败: $($p.Name)" }
    Write-Host "   ✓ $($p.Name) -> $target"
}

# ---------- 3. 构建 Web 并复制 ----------
if (-not $SkipWeb) {
    Write-Host "`n== [3/4] 构建 Web 前端" -ForegroundColor Cyan
    $web = Join-Path $root 'Web'
    Push-Location $web
    try {
        if (-not (Test-Path 'node_modules')) { npm install }
        npm run build
        if ($LASTEXITCODE -ne 0) { throw 'Web 构建失败' }
    } finally { Pop-Location }

    $webOut = Join-Path $out 'web'
    if (Test-Path $webOut) { Remove-Item -LiteralPath $webOut -Recurse -Force }
    Copy-Item -LiteralPath (Join-Path $web 'dist') -Destination $webOut -Recurse
    Write-Host "   ✓ Web -> $webOut"
} else {
    Write-Host "`n== [3/4] 跳过 Web 构建" -ForegroundColor Yellow
}

# ---------- 4. 打包 ----------
if ($Zip) {
    Write-Host "`n== [4/4] 打包" -ForegroundColor Cyan
    $zip = Join-Path $out ("MetaOrder-deploy-{0}.zip" -f (Get-Date -Format 'yyyyMMdd-HHmm'))
    $items = @($projects | ForEach-Object { $_.Name }) + @('web', 'Dockerfile', 'docker-compose.yml', 'nginx.conf', 'nginx-host.conf', 'deploy.sh', 'DEPLOY.md', 'sql')
    $exist = $items | ForEach-Object { Join-Path $out $_ } | Where-Object { Test-Path $_ }
    if (Test-Path $zip) { Remove-Item -LiteralPath $zip -Force }
    tar -a -c -f $zip @exist
    Write-Host ("   ✓ {0}  ({1:N1} MB)" -f $zip, ((Get-Item $zip).Length / 1MB))
} else {
    Write-Host "`n== [4/4] 未指定 -Zip，跳过打包" -ForegroundColor Yellow
}

Write-Host "`n全部完成。产物目录: $out" -ForegroundColor Green