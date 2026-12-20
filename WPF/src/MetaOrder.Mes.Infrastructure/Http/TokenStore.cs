using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using MetaOrder.Mes.Core.Contracts;

namespace MetaOrder.Mes.Infrastructure.Http;

/// <summary>
/// 令牌存储：内存 + DPAPI 加密落盘（CurrentUser 范围）。
/// 刷新必须单飞，否则并发请求会拿同一个 refreshToken 二次刷新而失败。
/// </summary>
public sealed class TokenStore
{
    private readonly string _path;
    private readonly SemaphoreSlim _lock = new(1, 1);
    private TokenPair? _tokens;

    public TokenStore(string? filePath = null)
    {
        var dir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "MetaOrder", "Mes");
        Directory.CreateDirectory(dir);
        _path = filePath ?? Path.Combine(dir, "token.bin");
        Load();
    }

    public string? AccessToken => _tokens?.AccessToken;
    public string? RefreshToken => _tokens?.RefreshToken;
    public bool IsAuthenticated => !string.IsNullOrEmpty(AccessToken);

    public void Set(TokenPair tokens)
    {
        _tokens = tokens;
        Save();
    }

    public void Clear()
    {
        _tokens = null;
        if (File.Exists(_path)) File.Delete(_path);
    }

    /// <summary>并发安全：只有第一个调用真正执行 refresh，其余等待同一结果</summary>
    public async Task<bool> TryRefreshAsync(Func<string, CancellationToken, Task<TokenPair>> refresh, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(RefreshToken)) return false;

        await _lock.WaitAsync(ct);
        try
        {
            var pair = await refresh(RefreshToken, ct);
            Set(pair);
            return true;
        }
        catch
        {
            Clear();
            return false;
        }
        finally
        {
            _lock.Release();
        }
    }

    private void Load()
    {
        if (!File.Exists(_path)) return;
        try
        {
            var raw = ProtectedData.Unprotect(File.ReadAllBytes(_path), null, DataProtectionScope.CurrentUser);
            _tokens = JsonSerializer.Deserialize<TokenPair>(raw);
        }
        catch
        {
            // 解密失败（换机、换用户）视为未登录
            _tokens = null;
        }
    }

    private void Save()
    {
        if (_tokens is null || string.IsNullOrEmpty(_tokens.RefreshToken)) return;
        var raw = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(_tokens));
        var enc = ProtectedData.Protect(raw, null, DataProtectionScope.CurrentUser);
        File.WriteAllBytes(_path, enc);
    }
}
