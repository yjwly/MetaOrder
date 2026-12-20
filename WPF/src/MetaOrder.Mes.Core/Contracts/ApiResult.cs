namespace MetaOrder.Mes.Core.Contracts;

/// <summary>
/// 与后端 SharedKernel.ApiResult 保持一致。HTTP 恒为 200，成功与否只看 Code。
/// </summary>
public class ApiResult<T>
{
    public int Code { get; set; }
    public string Message { get; set; } = "";
    public T? Data { get; set; }
    public bool Success { get; set; }
    public long Timestamp { get; set; }
}

public class ApiResult : ApiResult<object>
{
}

/// <summary>业务码，与后端约定一致</summary>
public static class BizCode
{
    public const int Ok = 0;
    public const int Unauthorized = 1001;
    public const int Forbidden = 1002;
    public const int BadRequest = 1003;
    public const int BadCredential = 1004;
    public const int Disabled = 1005;
    public const int RefreshExpired = 1006;
    public const int ServerError = 500;
}

/// <summary>业务异常：统一把 code != 0 的返回转成异常，避免每处都判 code</summary>
public class BizException : Exception
{
    public int Code { get; }

    public BizException(int code, string message) : base(message) => Code = code;
}
