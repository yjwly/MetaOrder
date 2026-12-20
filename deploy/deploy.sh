#!/usr/bin/env bash
# MetaOrder 服务器端一键部署脚本（在 publish 目录所在机器上执行）
# 用法：
#   ./deploy.sh init-db   初始化数据库（建库建表 + 管理员账号）
#   ./deploy.sh up        构建镜像并启动全部服务
#   ./deploy.sh down      停止并移除容器
#   ./deploy.sh logs      跟踪日志
#   ./deploy.sh ps        查看状态

set -euo pipefail
cd "$(dirname "$0")"

DB_PASS="${DB_PASS:?请先导出 DB_PASS 环境变量}"
MYSQL_CONTAINER="${MYSQL_CONTAINER:-mysql}"
COMPOSE="docker compose"
command -v docker >/dev/null 2>&1 || { echo "未安装 docker"; exit 1; }

case "${1:-up}" in
  init-db)
    echo ">> 正在对容器 [$MYSQL_CONTAINER] 执行 sql/init.sql"
    docker exec -i "$MYSQL_CONTAINER" mysql -uroot -p"$DB_PASS" < sql/init.sql
    echo ">> 数据库初始化完成（可重复执行）"
    ;;
  up)
    echo ">> 构建并启动全部服务"
    $COMPOSE up -d --build
    echo
    $COMPOSE ps
    echo
    echo ">> 访问 http://<服务器IP>/ ；接口网关在容器内 metaorder-gateway:8080"
    ;;
  down)
    $COMPOSE down
    ;;
  logs)
    $COMPOSE logs -f --tail=100
    ;;
  ps)
    $COMPOSE ps
    ;;
  *)
    echo "用法: ./deploy.sh [init-db|up|down|logs|ps]"
    exit 1
    ;;
esac