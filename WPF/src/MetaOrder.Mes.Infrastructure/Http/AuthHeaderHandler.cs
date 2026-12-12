using System.Net;
using System.Net.Http.Headers;
using MetaOrder.Mes.Core.Contracts;

namespace MetaOrder.Mes.Infrastructure.Http;

/// <summary>
/// 统一注入 Bearer；401 时静默刷新并重放一次。
/// 业务失败（code != 0）由 ApiClient 处理，不在这里判断。
/// </summary>
public sealed class AuthHeaderHandler : DelegatingHandler
{
    private readonly TokenStore _store;
    private readonly Func<string, CancellationToken, Task<TokenPair>> _refresh;

    public AuthHeaderHandler(TokenStore store, Func<string, CancellationToken, Task<TokenPair>> refresh)
    {
        _store = store;
        _refresh = refresh;
    }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
    {
        if (!string.IsNullOrEmpty(_store.AccessToken))
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _store.AccessToken);

        var response = await base.SendAsync(request, ct);
        if (response.StatusCode != HttpStatusCode.Unauthorized) return response;

        if (!await _store.TryRefreshAsync(_refresh, ct)) return response;

        var retry = await CloneAsync(request, ct);
        retry.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _store.AccessToken);
        response.Dispose();
        return await base.SendAsync(retry, ct);
    }

    private static async Task<HttpRequestMessage> CloneAsync(HttpRequestMessage request, CancellationToken ct)
    {
        var clone = new HttpRequestMessage(request.Method, request.RequestUri);
        foreach (var header in request.Headers)
            clone.Headers.TryAddWithoutValidation(header.Key, header.Value);

        if (request.Content is not null)
        {
            var body = await request.Content.ReadAsByteArrayAsync(ct);
            clone.Content = new ByteArrayContent(body);
            foreach (var header in request.Content.Headers)
                clone.Content.Headers.TryAddWithoutValidation(header.Key, header.Value);
        }
        return clone;
    }
}
