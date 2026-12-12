# WPF MES 桌面端（.NET 8 + DevExpress 23.2）

配套后端：`/api/auth`（deviceType=wpf）、`/api/system`（窗口授权）、`/api/mes`（业务，待实现）。

## 一、先把 DevExpress 23.2 的 DLL 放进来

本机没有 DevExpress 的 NuGet 缓存，也没有安装目录，所以项目**不使用 PackageReference**，改为引用本地 DLL：

```powershell
# 1) 先检测手上的 DLL 是哪一套（只检测、不拷贝）
powershell -File scripts\sync-devexpress.ps1 -Source "D:\DevExpress 23.2\Components\Bin\NetCore" -DryRun

# 2) 确认是 .NET(Core) 版后，正式同步到 libs\devexpress
powershell -File scripts\sync-devexpress.ps1 -Source "D:\DevExpress 23.2\Components\Bin\NetCore"
```

- 检测结果是 **Core** → 项目保持 `net8.0-windows`，直接可用。
- 检测结果是 **Framework** → 把 `src\MetaOrder.Mes.Client\MetaOrder.Mes.Client.csproj` 的 `TargetFramework` 改成 `net48`，并在项目里补 `licenses.licx`（.NET 8 路线不需要）。
- 想换目录不搬文件，也可以用参数覆盖：`dotnet build -p:DevExpressLibPath="D:\...\Bin\NetCore\"`。

DLL 清单与注意事项见 `libs\README.md`。

## 二、结构

```
src/
├─ MetaOrder.Mes.Core           # 契约与领域模型，无 UI / 无网络依赖
├─ MetaOrder.Mes.Infrastructure # HttpClient、令牌、SQLite 离线队列、打印
└─ MetaOrder.Mes.Client         # WPF 主程序（窗口、导航、DI 宿主）
libs/devexpress/                # 23.2 的托管 DLL（不进 Git）
scripts/                        # DevExpress 同步、检测
```

## 三、生成解决方案

```bash
cd src
dotnet new sln -n MetaOrder.Mes
dotnet sln add MetaOrder.Mes.Client MetaOrder.Mes.Core MetaOrder.Mes.Infrastructure
dotnet build
```

## 四、已就绪的骨架（不许 AI 重写）

| 文件 | 作用 |
| --- | --- |
| `Core/Contracts/*` | 与后端对齐的契约；主键 `long` 一律用 `string` + 转换器 |
| `Infrastructure/Http/TokenStore.cs` | DPAPI 加密落盘 + 刷新单飞 |
| `Infrastructure/Http/AuthHeaderHandler.cs` | 注入 Bearer、401 自动刷新重放 |
| `Infrastructure/Http/ApiClient.cs` | 统一解析 `ApiResult`，业务码异常化 |
| `Client/Navigation/WindowRegistry.cs` | windowCode → Window 类型，授权后才可打开 |

## 五、待补

- `Infrastructure/Offline/`：SQLite outbox + 后台冲刷（报工幂等的关键）
- `Client/Bootstrap/`：Host + 依赖注入 + Serilog + 全局异常
- `Client/Views/`：工单、报工、质检、设备窗口（用 `dxg:GridControl` 等控件）
- 主题初始化：`ApplicationThemeHelper.ApplicationThemeName = Theme.Win11Light.Name`（在 `App.xaml.cs` 里设一次）
