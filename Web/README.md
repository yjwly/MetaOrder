# Web ERP 前端（Vue 3 + TypeScript）

配套后端：`src/Services/*` + `src/WebGateway`（YARP :8080）。

## 运行

```bash
npm install
npm run dev        # http://localhost:5173，/api 已代理到 :8080
npm run typecheck  # 提交前必须通过
npm run build      # 产物 dist/ → 部署到 Nginx html/web-erp
```

## 已就绪的骨架（这些是"不许 AI 重写"的部分）

| 文件 | 作用 |
| --- | --- |
| `src/api/types.ts` | 与后端对齐的契约类型，主键全部 string |
| `src/http/request.ts` | 统一请求、业务码分流、1001 自动刷新重放 |
| `src/http/refresh.ts` | 刷新单飞，轮换后同步保存两个令牌 |
| `src/store/user.ts` | 令牌与用户信息，持久化到 localStorage |
| `src/store/permission.ts` | 菜单树与按钮码集合 |
| `src/router/index.ts` | 基础路由与登录守卫 |
| `src/router/dynamic.ts` | 菜单 → 路由映射（按 views 同构约定） |
| `src/directives/perm.ts` | 按钮级权限指令 |
| `src/layouts/AuthLayout.vue` | 登录/注册共用外壳（左侧品牌区 + 右侧卡片位） |
| `src/styles/auth.css` | 登录/注册卡片样式（全局，`auth-` 前缀） |

## 页面现状

| 路由 | 页面 | 状态 |
| --- | --- | --- |
| `/login` | 账号登录（用户名 / 手机号 / 邮箱同一输入框，deviceType=web） | 已完成，待后端联调 |
| `/register` | 手机号 / 邮箱注册（验证码 + 协议勾选） | 界面完成，接口待后端提供 |
| `/` | 工作台占位（登录后落地页） | 占位 |
| `/demo/list` | 生产工单列表（教学模板：查询/表格/分页/弹窗表单/删除） | 已完成，用假数据 |

## 后端待补接口（前端已按此契约调用）

```
POST /api/auth/register     body: { account, accountType: 'phone'|'email', code, password }  → ApiResult<null>
POST /api/auth/code         body: { account, accountType, scene: 'register'|'reset' }        → ApiResult<null>
POST /api/auth/login        现有接口，需支持 userName 传手机号/邮箱时按账号解析
```

第三方登录（微信 / QQ / 企业微信）目前只有入口和提示，未接后端，需要走各自的 OAuth 回调后在服务端换令牌。

## 待补

- `src/api/system/*.ts`：按 `Controllers/` 逐个补接口封装
- `src/layout/`：侧边栏 + 顶栏 + 页签
- `src/components/ProTable`：列表页统一骨架
- 登录成功后拉取菜单并 `router.addRoute` 挂载动态路由

## 上手材料

- `docs/Vue3速查表.html`：只讲本项目用得到的六个概念、列表页五件套、十个常见坑、三个练手任务
- `src/views/demo/list/index.vue`：带逐段注释的列表页模板，接后端只改 `fetchList()` 里两行
