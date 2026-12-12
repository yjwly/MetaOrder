<#
.SYNOPSIS
  把 DevExpress 23.2 的 DLL 同步到 WPF\libs\devexpress，并检测它们属于 .NET 还是 .NET Framework 构建。

.EXAMPLE
  powershell -File scripts\sync-devexpress.ps1 -Source "D:\DevExpress 23.2\Components\Bin\NetCore"

.EXAMPLE
  powershell -File scripts\sync-devexpress.ps1 -Source "...\Bin\Framework" -DryRun
#>
param(
    [Parameter(Mandatory = $true)][string]$Source,
    [string]$Dest = (Join-Path $PSScriptRoot '..\libs\devexpress'),
    [switch]$DryRun,
    [switch]$SkipCopy
)

if (-not (Test-Path -LiteralPath $Source)) {
    Write-Host "源目录不存在：$Source" -ForegroundColor Red
    exit 1
}

function Get-TargetFramework([string]$path) {
    try {
        $text = [System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes($path))
        if ($text -match '\.NETCoreApp,Version=v(\d+\.\d+)') { return "net$($Matches[1]) (Core)" }
        if ($text -match '\.NETFramework,Version=v(\d+\.\d+)') { return "net$($Matches[1].Replace('.', '')) (Framework)" }
        return '未知'
    }
    catch { return '读取失败' }
}

$dlls = Get-ChildItem -LiteralPath $Source -Filter '*.dll' -File -ErrorAction SilentlyContinue
if (-not $dlls) {
    Write-Host "目录里没有 dll：$Source（子目录里的不算，请指向具体那一套 Bin 目录）" -ForegroundColor Yellow
    exit 1
}

$report = foreach ($d in $dlls) {
    [pscustomobject]@{ Name = $d.Name; Tfm = (Get-TargetFramework $d.FullName); SizeKB = [math]::Round($d.Length / 1KB) }
}

$report | Group-Object Tfm | ForEach-Object {
    Write-Host ("{0,-24} {1,4} 个" -f $_.Name, $_.Count) -ForegroundColor Cyan
}
Write-Host ""

$core = $report | Where-Object { $_.Tfm -like '*Core*' }
if ($core.Count -gt 0) {
    Write-Host "结论：这是 .NET（Core）构建 → 项目保持 <TargetFramework>net8.0-windows</TargetFramework>" -ForegroundColor Green
}
elseif (($report | Where-Object { $_.Tfm -like '*Framework*' }).Count -gt 0) {
    Write-Host "结论：这是 .NET Framework 构建 → 把 MetaOrder.Mes.Client.csproj 改成 <TargetFramework>net48</TargetFramework>，并补 licenses.licx" -ForegroundColor Yellow
}
Write-Host ""

if ($DryRun -or $SkipCopy) {
    Write-Host "（仅检测，未拷贝）"
    exit 0
}

New-Item -ItemType Directory -Force -Path $Dest | Out-Null
Copy-Item -LiteralPath $dlls.FullName -Destination $Dest -Force
Write-Host ("已拷贝 {0} 个 dll 到 {1}" -f $dlls.Count, (Resolve-Path $Dest)) -ForegroundColor Green
Write-Host "下次 dotnet build 会自动引用该目录下的全部程序集。"
