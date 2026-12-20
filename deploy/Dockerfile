# 通用服务镜像：构建时把某个服务的发布产物 COPY 进来，启动命令由 compose 的 command 指定
FROM mcr.microsoft.com/dotnet/aspnet:8.0

WORKDIR /app
COPY . /app

ENV ASPNETCORE_ENVIRONMENT=Production \
    TZ=Asia/Shanghai \
    DOTNET_RUNNING_IN_CONTAINER=true

# 各服务 appsettings.json 里的 Urls 会覆盖这里的默认值，端口以内网互通为准
EXPOSE 5001 5002 5100 5200 8080

ENTRYPOINT ["dotnet"]