namespace MetaOrder.Mes.Core.Contracts;

/// <summary>分页入参，PageSize 上限 200（后端会回落为 20）</summary>
public class PagedQuery
{
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? Keyword { get; set; }
}

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int Total { get; set; }
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNext { get; set; }
}

/// <summary>登录参数，DeviceType 固定 wpf</summary>
public class LoginDto
{
    public string UserName { get; set; } = "";
    public string Password { get; set; } = "";
    public string DeviceType { get; set; } = "wpf";
}

public class TokenPair
{
    public string AccessToken { get; set; } = "";
    public string RefreshToken { get; set; } = "";
}

/// <summary>窗口授权：Id/租户等主键一律 string，避免 long 精度问题在序列化层反复出现</summary>
public class SysWpfWindow
{
    public string Id { get; set; } = "";
    public string WindowCode { get; set; } = "";
    public string WindowName { get; set; } = "";
}

public class SysMenu
{
    public string Id { get; set; } = "";
    public string ParentId { get; set; } = "";
    public string Name { get; set; } = "";
    public string? Url { get; set; }
    public string? Icon { get; set; }
    public int Sort { get; set; }
}
