# 移动端（uni-app + Vue 3 + TypeScript，主发微信小程序）

配套后端：`/api/auth`（deviceType=mp）、`/api/system`（菜单/字典）、`/api/mes`（业务，待实现）。

## 初始化

用官方模板生成工程外壳，再把本目录 `src/` 下的文件放进去（**不要手写 package.json 的 @dcloudio 版本号**）：

```bash
npx degit dcloudio/uni-preset-vue#vite-ts metaorder-mobile
cd metaorder-mobile && npm install
```

然后把本目录 `src/` 覆盖过去，HBuilderX 或 `npm run dev:mp-weixin` 打开：

```bash
npm run dev:mp-weixin     # 产物 dist/dev/mp-weixin，用微信开发者工具导入
```

## 已就绪的骨架（不许 AI 重写）

| 文件 | 作用 |
| --- | --- |
| `src/utils/request.ts` | 基于 uni.request 的统一请求：鉴权、业务码分流、1001 刷新重放 |
| `src/utils/auth.ts` | 令牌读写与清理（Storage） |
| `src/store/user.ts` | 用户与令牌状态 |
| `src/api/types.ts` | 与后端对齐的契约，主键全部 string |
| `src/pages.json` | 主包只放登录与首页，业务进分包 |

## 待补

- `src/api/mes.ts`：报工相关接口（含 client_request_id 幂等键）
- `src/pages-work/`：扫码、填报、记录三个页面及分包配置
- 弱网队列：`src/utils/queue.ts` + 首页待提交角标
- 微信登录：需后端补 `/api/auth/wechatlogin`，一期用账号密码登录
