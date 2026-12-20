using System.Windows;

namespace MetaOrder.Mes.Client.Navigation;

public sealed record WindowEntry(string Code, string Title, Type WindowType);

/// <summary>
/// 窗口授权核心：windowCode → Window 类型；
/// 只有后端 /api/system/window/getwindowsbyuserid 返回的编码才会被装配进导航。
/// </summary>
public sealed class WindowRegistry
{
    private readonly Dictionary<string, WindowEntry> _map = new(StringComparer.OrdinalIgnoreCase);

    public WindowRegistry Register<TWindow>(string code, string title) where TWindow : Window
    {
        _map[code] = new WindowEntry(code, title, typeof(TWindow));
        return this;
    }

    public IReadOnlyList<WindowEntry> BuildAuthorized(IEnumerable<string> grantedCodes) =>
        grantedCodes
            .Where(_map.ContainsKey)
            .Select(code => _map[code])
            .ToList();

    public bool IsGranted(string code, IEnumerable<string> grantedCodes) =>
        grantedCodes.Any(c => string.Equals(c, code, StringComparison.OrdinalIgnoreCase));
}
