using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using MetaOrder.Mes.Core.Contracts;

namespace MetaOrder.Mes.Infrastructure.Http;

/// <summary>后端 long 主键统一输出为字符串，前端避免精度丢失</summary>
public sealed class LongToStringConverter : JsonConverter<string>
{
    public override string Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options) =>
        reader.TokenType switch
        {
            JsonTokenType.Number => reader.TryGetInt64(out var l) ? l.ToString() : reader.GetDouble().ToString("0"),
            JsonTokenType.String => reader.GetString() ?? "",
            JsonTokenType.Null => "",
            _ => throw new JsonException($"无法把 {reader.TokenType} 转换为 string")
        };

    public override void Write(Utf8JsonWriter writer, string value, JsonSerializerOptions options) =>
        writer.WriteStringValue(value);
}

public sealed class ApiClient
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNameCaseInsensitive = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new LongToStringConverter() }
    };

    private readonly HttpClient _http;

    public ApiClient(HttpClient http) => _http = http;

    public async Task<T> GetAsync<T>(string url, CancellationToken ct = default)
    {
        using var resp = await _http.GetAsync(url, ct);
        return await ReadAsync<T>(resp, ct);
    }

    public async Task<T> PostAsync<T>(string url, object body, CancellationToken ct = default)
    {
        using var resp = await _http.PostAsJsonAsync(url, body, Options, ct);
        return await ReadAsync<T>(resp, ct);
    }

    public async Task PostAsync(string url, object body, CancellationToken ct = default) =>
        await PostAsync<object?>(url, body, ct);

    /// <summary>形如 { accessToken, refreshToken } 的裸对象接口（登录 / 刷新）</summary>
    public async Task<T> PostRawAsync<T>(string url, object body, CancellationToken ct = default)
    {
        using var resp = await _http.PostAsJsonAsync(url, body, Options, ct);
        resp.EnsureSuccessStatusCode();
        return (await resp.Content.ReadFromJsonAsync<T>(Options, ct))!;
    }

    private static async Task<T> ReadAsync<T>(HttpResponseMessage resp, CancellationToken ct)
    {
        resp.EnsureSuccessStatusCode();
        var result = await resp.Content.ReadFromJsonAsync<ApiResult<T>>(Options, ct);
        if (result is null) throw new BizException(BizCode.ServerError, "响应体为空");

        if (result.Code != BizCode.Ok)
            throw new BizException(result.Code, result.Message);

        return result.Data!;
    }
}
