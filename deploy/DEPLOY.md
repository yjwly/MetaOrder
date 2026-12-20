# MetaOrder 后端 + Web 部署说明（Linux / Docker）

生成时间：2026-12-14 · 后端 .NET 8（Release 发布）· 前端 Vue3 + Vite 构建产物

## 一、包里有什么

| 路径 | 内容 |
| --- | --- |
| `AuthService/` `SystemService/` `ErpService/` `MesService/` `WebGateway/` | 五个服务的发布产物（含各自 `appsettings.json`） |
| `web/` | Web 前端构建产物（`Web/dist` 的内容），由 Nginx 托管 |
| `Dockerfile` | 五个服务共用的运行时镜像定义 |
| `docker-compose.yml` | 一键起全部服务 + Redis + Nginx |
| `nginx.conf` | Nginx 配置（Docker 版，挂在 `/etc/nginx/conf.d/default.conf`） |
| `nginx-host.conf` | Nginx 配置（裸机版，反向代理到 `127.0.0.1:8080`） |
| `deploy.sh` | 服务器端一键脚本：`init-db` / `up` / `down` / `logs` / `ps` |
| `sql/init.sql` | 建库建表 + 种子数据，可重复执行 |

## 二、数据库已经初始化好了

服务器 `<服务器IP>` 的 MySQL 原来是空的（只有系统库），现已执行 `sql/init.sql`：

- 建了 4 个库：`sys_db`、`log_db`、`erp_db`、`mes_db`
- `sys_db` 下 15 张业务表，`log_db` 下日志表 `sys_system_log_202612`
- 内置账号：**admin**（初始密码写在 `sql/init.sql` 的种子数据里）（ID=1，密码哈希 = `MD5(密码 + 用户ID)`）

以后换机器或清库，重新跑一次即可：

```bash
docker exec -i mysql mysql -uroot -p'CHANGE_ME_DB_PASSWORD' < sql/init.sql
```

> 换密码时注意：`sys_user.password_hash` 必须重算，算法是 `MD5(明文 + 用户ID)`，小写。例如 ID=1、密码为 `abc123` → `MD5('abc1231')`。

## 三、Docker 部署（推荐）

1. 把整个包传到服务器，例如 `/opt/metaorder`：

```bash
scp -r publish root@<服务器IP>:/opt/metaorder
```

2. 进目录，给脚本执行权限：

```bash
cd /opt/metaorder
chmod +x deploy.sh
```

3. 起服务：

```bash
./deploy.sh up
```

4. 浏览器打开 `http://<服务器IP>/`，用 `admin` 与初始密码登录（初始密码见 `sql/init.sql` 里的种子哈希，首次登录后务必修改）。

常用命令：

```bash
./deploy.sh ps        # 看状态
./deploy.sh logs      # 跟日志
./deploy.sh down      # 全停
docker compose up -d --build metaorder-auth   # 只重建某个服务
```

### 端口与网络

- 对外只开 **80**（Nginx）。业务端口 5001/5002/5100/5200/8080 都在容器内网，不暴露到公网。
- MySQL、Consul 用宿主机上已有的容器，容器内通过 `host.docker.internal` 访问（compose 里已加 `host-gateway`）。
- Redis 由 compose 单独起一个 `metaorder-redis`，没有复用宿主机上那套 7001–7006（那套疑似集群，连接参数不好猜）。

### 配置怎么改

配置项优先读环境变量，`docker-compose.yml` 里已经写全了；改完 `./deploy.sh up` 即可生效。键名规则是 `appsettings.json` 里的 `:` 换 `__`：

| 配置 | 环境变量 | 当前值 |
| --- | --- | --- |
| 主库连接 | `Db__Default__ConnString` | `sys_db` / `erp_db` / `mes_db` 按服务区分 |
| 日志库 | `LogDb__ConnString` | `log_db` |
| Redis | `Redis__ConnString` | `redis:6379,defaultDatabase=0/1/2` |
| Consul 服务端 | `Consul__Address` | `http://host.docker.internal:8500` |
| 注册给别的服务用的地址 | `Consul__ServiceAddress` | `metaorder-auth` / `metaorder-system` … |
| JWT 密钥 | `Auth__SecretKey` | 三个服务必须一致 |
| 网关下游地址 | `ReverseProxy__Clusters__auth-cluster__Destinations__auth__Address` | `http://metaorder-auth:5001/`（其余同构） |

**上线前务必把 `Auth__SecretKey` 换成自己的随机串**，四个服务（auth / system / erp / mes）保持一致，否则跨服务鉴权会失败。

## 四、裸机部署（不用 Docker）

1. 装 .NET 8 **ASP.NET Core Runtime**：

```bash
# Ubuntu / Debian
apt install -y dotnet-runtime-8.0 aspnetcore-runtime-8.0
# 或脚本安装：curl -sSL https://dot.net/v1/dotnet-install.sh | bash -s -- --channel 8.0 --runtime aspnetcore
```

2. 五个服务各自的 `appsettings.json` 已经改成 `127.0.0.1` + 真实密码，直接起：

```bash
cd AuthService   && dotnet AuthService.dll   &
cd SystemService && dotnet SystemService.dll &
cd ErpService    && dotnet ErpService.dll    &
cd MesService    && dotnet MesService.dll    &
cd WebGateway    && dotnet WebGateway.dll    &
```

3. 前端产物丢给 Nginx：

```bash
mkdir -p /var/www/metaorder/web
cp -r web/* /var/www/metaorder/web/
cp nginx-host.conf /etc/nginx/conf.d/metaorder.conf
nginx -t && systemctl reload nginx
```

裸机模式下 `appsettings.json` 里的 Redis 写的是 `127.0.0.1:7001`。如果宿主机上那套 7001–7006 是 Redis Cluster 且对外 announce 的是容器内网 IP，直接连会失败，两种处理：

- 另起一个单机 Redis（`docker run -d --name redis -p 6380:6379 redis:7-alpine`），把 `Redis__ConnString` 改成 `127.0.0.1:6380`
- 或者按集群拓扑把 6 个节点都写上：`127.0.0.1:7001,127.0.0.1:7002,...`

## 五、这次改了什么

1. **登录路由**：原来控制器写 `[Route("api/auth/[action]")]`，加上方法上的 `[HttpPost("login")]` 会拼成 `/api/auth/Login/login`，前端调的 `/api/auth/login` 根本命中不了，已改成 `[Route("api/auth")]`。
2. **JWT 校验**：AuthService 原来 `options.Authority = "MetaOrder"`（不是 URL），带 `[Authorize]` 的接口会去拉 OIDC 元数据然后报错，改成用 `Auth:SecretKey` 本地对称校验。
3. **SystemService** 去掉了 `UseHttpsRedirection()`，避免网关后面出现 307 跳到 https。
4. **MesService 的 appsettings.json 是坏 JSON**（`"localhost:6379` 少了引号），启动会直接崩，已修好；顺带把库名从 `erp_db` 改成 `mes_db`。
5. **Consul 注册地址**：新增 `Consul:ServiceAddress`，注册到 Consul 的地址和健康检查 URL 不再硬编码 `localhost`（原来跨机拿到的服务地址永远指向本机）。
6. 四个服务的连接串统一成 `127.0.0.1:3306` + 新密码 + `utf8mb4`，网关补了各服务真实端口。
7. **Web 前端构建**：`src/views/demo/list/index.vue` 表格插槽里的 `row` 是 `DefaultRow` 类型，`vue-tsc` 报错导致 `npm run build` 失败，加了 `as WorkOrder` 断言，现在能正常出包。

## 六、排查顺序

1. `docker compose ps` 看哪个容器没起来；
2. `docker compose logs --tail=200 metaorder-auth` 看启动日志，常见是数据库连不上（`host.docker.internal` 解析不到 / root 只允许 localhost 登录）；
3. 页面能打开但接口 502：网关容器没起来，或 `ReverseProxy__Clusters__*` 里的地址不是容器名；
4. 登录报 500：看 auth 日志，多半是 Redis 连不上（`refresh_token:*` 存在 Redis 里）；
5. Consul 里服务是红色：健康检查地址 `http://metaorder-auth:5001/health` 要能被 Consul 容器访问到。当前 Consul 跑在宿主机容器里、和本 compose 不在同一网络，检查会不通，但不影响网关转发（网关用的是静态地址）。

## 七、还没做的

- `ErpService` / `MesService` 目前是空壳，能起来但没有业务接口；
- 注册接口 `/api/auth/register`、发验证码 `/api/auth/code` 后端还没实现，注册页提交会失败；
- 微信 / QQ 登录、文件上传都还没做；
- 前端侧边栏布局和动态菜单注入还没接（`sys_menu` 数据已经有了）。