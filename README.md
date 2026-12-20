# 元序 MetaOrder

> ERP + MES 一体化系统，面向中小制造企业的数字化解决方案。

## 项目简介

元序 MetaOrder 是一个多租户 ERP + MES 一体化系统，覆盖从采购、销售、库存到生产工单、报工、质检的全流程业务。

- **多租户**：一套系统服务多个企业，数据隔离
- **微服务**：按业务拆分成独立服务，可独立部署
- **多端覆盖**：Web ERP + WPF 桌面 MES + uni-app 移动端

## 技术栈

### 后端
- **.NET 8** - 运行时
- **ASP.NET Core** - Web API 框架
- **Autofac** - 依赖注入容器
- **SqlSugar** - ORM 框架
- **MySQL** - 主数据库
- **Redis** - 缓存 / 分布式锁 / 刷新令牌
- **RabbitMQ** - 消息队列
- **Serilog** - 日志框架
- **JWT** - 认证授权
- **YARP** - API 网关
- **Consul** - 服务注册发现

### 前端

| 端 | 技术选型 | 目录 |
| --- | --- | --- |
| Web ERP | Vue 3.5 + TypeScript + Vite 5 + Element Plus 2.8 + Pinia 2 + Vue Router 4 + Axios | `Web/` |
| 桌面 MES | .NET 8（`net8.0-windows`）+ WPF + DevExpress 23.2 + CommunityToolkit.Mvvm 路线 | `WPF/` |
| 移动端 | uni-app（Vue 3 + TypeScript）+ Vite | `Uniapp/` |

## 项目结构

```text
MetaOrder/
├─ src/                         后端
│  ├─ BuildingBlocks/           共享基础设施
│  │  ├─ SharedKernel           枚举、基类、接口
│  │  ├─ Shared.Db              SqlSugar 封装、Redis、工作单元
│  │  ├─ Shared.Web             Serilog、Swagger 配置
│  │  ├─ Shared.Mq              RabbitMQ 封装
│  │  └─ Shared.Clients         Refit 跨服务调用
│  ├─ Services/                 业务服务
│  │  ├─ AuthService            认证服务      :5001
│  │  ├─ SystemService          系统管理      :5002
│  │  ├─ ErpService             ERP 业务      :5100
│  │  └─ MesService             MES 生产      :5200
│  └─ WebGateway                YARP 网关     :8080
│
├─ Web/                         Web ERP（Vue 3 + TS）
│  ├─ docs/                     上手材料
│  ├─ src/
│  │  ├─ api/                   接口封装与契约类型
│  │  ├─ http/                  axios 实例、令牌刷新单飞
│  │  ├─ store/                 用户与权限状态（持久化）
│  │  ├─ router/                路由表、动态路由、登录守卫
│  │  ├─ layouts/               认证页外壳
│  │  ├─ views/                 业务页面
│  │  └─ styles/                全局样式与主题变量
│  └─ vite.config.ts            开发代理 /api → :8080
│
├─ WPF/                         桌面 MES（.NET 8）
│  ├─ libs/devexpress/          DevExpress 23.2 本地 DLL（不入库）
│  ├─ scripts/                  同步 / 校验 DLL 的脚本
│  └─ src/                      Client / Core / Infrastructure 三工程
│
└─ Uniapp/                      移动端报工 / 巡检（uni-app）
   └─ src/                      源码（工程外壳用官方模板生成）
```

## 核心功能

### ERP 模块
- 采购管理：采购申请 → 采购订单 → 到货入库
- 销售管理：销售报价 → 销售订单 → 发货出库
- 库存管理：实时库存、库存预警、盘点
- 财务管理：应收应付、成本核算

### MES 模块
- 生产工单：工单下达、派工、领料
- 报工管理：移动端扫码报工、完工上报
- 质量管理：来料检验、过程检验、成品检验
- 设备管理：设备台账、维保记录、OEE分析

### 系统管理
- 多租户：租户开通、套餐管理、数据隔离
- 用户权限：用户、角色、菜单、按钮级权限
- 组织架构：集团 → 公司 → 工厂 → 车间 → 仓库
- 数据字典：基础数据可配置化

## 接口约定

三端统一按下面的规则对接后端，前端封装已按此实现，新增接口照此写即可。

- **统一返回**：`ApiResult<T> { code, message, data, success, timestamp }`，HTTP 状态码恒为 200，业务成败看 `code`
- **业务码**：`0` 成功、`1001` 未登录（触发刷新令牌并重放）、`1002` 无权限、`1003` 参数错误、`1004` 密码错误、`1005` 账号禁用、`1006` 刷新令牌过期、`500` 服务器错误
- **分页**：请求 `pageIndex` / `pageSize`（1–200）/ `keyword`，返回 `PagedResult{ items, total, pageIndex, pageSize, totalPages, hasNext }`
- **主键**：后端雪花 ID，前端一律按 `string` 处理，禁止转 number
- **登录**：`POST /api/auth/login`，`login` 返回裸对象 `{ accessToken, refreshToken }`（未包 `ApiResult`）；`deviceType` 取 `web` / `wpf` / `mp`
- **令牌**：accessToken 2 小时，refreshToken 7 天且每次刷新轮换，前端必须保存刷新后的新 refreshToken
- **开发期**：前端只调网关 `:8080`，由 Vite 代理转发，不在浏览器里跨域直连各服务

前端待后端补齐的接口：

```text
POST /api/auth/register   { account, accountType: 'phone'|'email', code, password }
POST /api/auth/code        { account, accountType, scene: 'register'|'reset' }
POST /api/auth/login       需支持 userName 传手机号 / 邮箱时按账号解析
```

## 快速开始

### 环境要求
- .NET 8 SDK
- MySQL 8.0+
- Redis 6.0+
- RabbitMQ 3.8+
- Consul（服务注册发现）
- Node.js 20+

### 后端启动

```bash
# 1. 还原 NuGet 包
dotnet restore

# 2. 初始化数据库
# 执行 init-database.sql 创建表

# 3. 启动服务（每个服务单独一个终端）
cd src/Services/AuthService
dotnet run

cd src/Services/SystemService
dotnet run

# 4. 启动网关
cd src/WebGateway
dotnet run
```

### 前端启动

```bash
# Web ERP
cd Web
npm install
npm run dev        # http://localhost:5173，/api 代理到 :8080
npm run typecheck  # 提交前必须通过
npm run build      # 产物 dist/

# 桌面 MES（需先把 DevExpress 23.2 的 DLL 放进 WPF/libs/devexpress/）
cd WPF
dotnet build src/MetaOrder.Mes.sln

# 移动端（先用官方模板生成外壳，再把 src 覆盖进去）
npx degit dcloudio/uni-preset-vue#vite-ts Uniapp
```

Web 端已实现的页面：

| 路由 | 页面 | 状态 |
| --- | --- | --- |
| `/login` | 账号登录（用户名 / 手机号 / 邮箱同一输入框） | 待联调 |
| `/register` | 手机号 / 邮箱注册（验证码、协议勾选） | 界面完成，接口待补 |
| `/` | 工作台占位 | 占位 |
| `/demo/list` | 生产工单列表（教学模板，假数据） | 可直接运行 |

## 部署

```text
┌─────────┐     ┌─────────┐
│  Nginx  │────▶│  YARP   │  网关
└─────────┘     └─────────┘
                      │
        ┌───────┬───────┼───────┬───────┐
        ▼       ▼       ▼       ▼       ▼
    AuthSvc  SysSvc  ErpSvc  MesSvc  WGW
        │       │       │       │
        └───────┴───┬───┴───────┘
                    ▼
              ┌─────────┐
              │ MySQL   │  主库
              │ Redis   │  缓存
              │ RabbitMQ│  消息
              └─────────┘
```

Nginx 配置：

```nginx
# 上游服务定义
upstream yarp_server {
    server 127.0.0.1:8080;
}

server {
    listen 80;
    server_name localhost;

    # Web 前端静态文件
    location / {
        root   html/web-erp;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # 所有 API 都转发到 YARP
    location /api/ {
        proxy_pass http://yarp_server;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 文档

- `Web/docs/Vue3速查表.html`：Vue3 最小必要知识、列表页五件套、常见坑、练手任务
- `Web/README.md`：Web 端骨架说明、页面清单、后端待补接口
- `WPF/README.md`：WPF 工程结构与 DevExpress DLL 的放置方式
- `Uniapp/README.md`：uni-app 外壳生成与目录约定

## 待办

后端：
- 补 `register` / `code` 接口与微信、QQ 第三方登录回调
- 登录接口支持手机号、邮箱作为账号
- SystemService 补 CORS 与租户中间件；网关后关闭 HTTPS 重定向（否则 307）
- ErpService / MesService 业务接口（当前为空壳）
- 报工接口补幂等键，避免重复上报

前端：
- Web：侧边栏布局、`ProTable` 通用列表组件、登录后拉菜单注入动态路由
- WPF：离线队列（SQLite outbox）、Host 启动引导、工单/报工/质检/设备页面
- Uniapp：扫码页、报工提交、弱网队列