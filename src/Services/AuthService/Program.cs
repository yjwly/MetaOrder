using Autofac;
using Autofac.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Shared.Db.Base;
using Shared.Web.Base;
using System.Reflection;
using static Shared.Db.Base.DbContextSetup;
using SharedKernel.Helper;
using System.Text;
using AuthService.Other;


var builder = WebApplication.CreateBuilder(args);

//使用autofac替代默认容器
builder.Host.UseServiceProviderFactory(new AutofacServiceProviderFactory());
//添加Serilog日志
builder.AddMetaOrderSerilog();
// Add services to the container.

builder.Services.AddControllers(options =>
{
    options.Filters.Add<GlobalExceptionFilter>();
});
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
//配置swagger文档
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "权限认证服务",
        Version = "v1",
        Description = "用户登录、Token 签发、权限校验"
    });

    // 加 JWT 认证
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT"
    });
    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
    });
    //  XML 注释
    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    options.IncludeXmlComments(xmlPath);
});
//拿当前用户登录
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<SharedKernel.ITenantContext, SharedKernel.TenantContext>();

//添加 SqlSugar 数据库连接（存用户、角色、菜单）
builder.Services.AddMateOrder(builder.Configuration);
//添加 redis缓存
builder.Services.AddMaterOrderRedis(builder.Configuration);
// 添加 OpenIddict OAuth2
builder.Services.AddOpenIddict()
    .AddServer(options =>
    {
        options.SetTokenEndpointUris("/connect/token");
        options.AllowPasswordFlow();
        options.AllowRefreshTokenFlow();
        options.AcceptAnonymousClients();
        options.AddDevelopmentEncryptionCertificate()
               .AddDevelopmentSigningCertificate();
        options.UseAspNetCore()
               .EnableTokenEndpointPassthrough();
    });

//添加 JWT 认证
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Auth:Issuer 是自定义签发者名称（不是 URL），设 Authority 会去拉 OIDC 元数据并失败，改为本地对称密钥校验
        options.RequireHttpsMetadata = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Auth:Issuer"],
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Auth:SecretKey"]!))
        };
    });
builder.Services.AddAuthorization();
//注入Api路径
builder.Host.ConfigureContainer<ContainerBuilder>(container =>
{
    container.RegisterType<AppInitializer>().SingleInstance();
});
// 配置 Autofac 自动注册
builder.Host.ConfigureContainer<ContainerBuilder>(container =>
{
    // 自动注册所有以 AppService / Repository 结尾的类
    container.RegisterAssemblyTypes(typeof(Program).Assembly)
        .Where(t => t.Name.EndsWith("Service") || t.Name.EndsWith("Repository"))
        .AsSelf()
        .AsImplementedInterfaces()
        .InstancePerLifetimeScope();
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
// 注册到 Consul
await app.RegisterConsul("AuthService", 5001);

// 退出时注销
app.Lifetime.ApplicationStopped.Register(async () =>
{
    await app.DeregisterConsul("AuthService");
});
// 启动时初始化API资源
using (var scope = app.Services.CreateScope())
{
    var initializer = scope.ServiceProvider.GetRequiredService<AppInitializer>();
    await initializer.InitApiResourcesAsync();
}
app.UseAuthentication();
app.UseAuthorization();

// 租户过滤器中间件
app.UseMiddleware<TeantFilterMiddleware>();

app.MapControllers();

app.Run();
