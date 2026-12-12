# DevExpress 23.2 本地 DLL 目录

把 DevExpress 23.2 的托管 DLL 放在本目录（`libs\devexpress\`），项目会自动全量引用，无需 NuGet。

## 先确认 DLL 属于哪一套

DevExpress 安装包同时提供两套构建，**不能混用**：

| 来源路径 | 目标框架 | 对应项目设置 |
| --- | --- | --- |
| `Components\Bin\Framework\` | .NET Framework 4.x | `<TargetFramework>net48</TargetFramework>` |
| `Components\Bin\NetCore\`（或 `Bin\.NET\`） | .NET 6 / 7 / 8 | `<TargetFramework>net8.0-windows</TargetFramework>` |

检测命令：

```powershell
powershell -File ..\scripts\sync-devexpress.ps1 -Source "D:\DevExpress 23.2\Components\Bin\NetCore" -DryRun
```

脚本会逐个读出 DLL 的目标框架并给出结论。

## 最少需要哪些 DLL

做「表格 + 表单 + 图表」这类 MES 界面，通常至少要这几组（其余按需补）：

- `DevExpress.Data.v23.2.dll`、`DevExpress.Data.Desktop.v23.2.dll`
- `DevExpress.Utils.v23.2.dll`
- `DevExpress.Mvvm.v23.2.dll`
- `DevExpress.Printing.v23.2.dll`
- `DevExpress.Xpf.Core.v23.2.dll`
- `DevExpress.Xpf.Grid.v23.2.dll`（表格）、`DevExpress.Xpf.Editors.v23.2.dll`（编辑器）
- 主题：`DevExpress.Xpf.Themes.*.v23.2.dll`，用到哪个主题放哪个

**做法建议：把整个 `Bin\NetCore` 目录的 dll 全拷过来**，再删掉明确的 WinForms / ASP.NET / Reporting Server 等无关程序集。少一个依赖 DLL 的报错往往出现在运行时而不是编译时，很难排查。

## 注意

- 这些是二进制文件，建议不提交到 Git，改用脚本在构建前同步；团队内约定统一版本号（v23.2）。
- 若走 net48 路线，需要在项目里加入 `licenses.licx`（内容形如 `DevExpress.Xpf.Grid.GridControl, DevExpress.Xpf.Grid.v23.2`）；.NET 8 路线不需要。
