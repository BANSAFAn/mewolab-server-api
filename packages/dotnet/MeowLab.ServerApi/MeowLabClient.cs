using System.Net.Http.Json;
using System.Text.Json.Serialization;
using System.Web;

namespace MeowLab.ServerApi;

public sealed record MeowLabServer(
    [property: JsonPropertyName("slug")] string Slug,
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("ip")] string Ip,
    [property: JsonPropertyName("accessMode")] string AccessMode,
    [property: JsonPropertyName("country")] string? Country = null,
    [property: JsonPropertyName("playersOnline")] int? PlayersOnline = null,
    [property: JsonPropertyName("playersMax")] int? PlayersMax = null,
    [property: JsonPropertyName("verified")] bool? Verified = null,
    [property: JsonPropertyName("featured")] bool? Featured = null,
    [property: JsonPropertyName("tagline")] string? Tagline = null,
    [property: JsonPropertyName("description")] string? Description = null,
    [property: JsonPropertyName("tags")] string[]? Tags = null
);

public sealed record ServersResponse(
    [property: JsonPropertyName("total")] int Total,
    [property: JsonPropertyName("returned")] int? Returned,
    [property: JsonPropertyName("servers")] List<MeowLabServer> Servers
);

public sealed record SafetyProjectEntry(
    [property: JsonPropertyName("slug")] string Slug,
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("category")] string Category,
    [property: JsonPropertyName("status")] string Status,
    [property: JsonPropertyName("verified")] bool? Verified = null
);

public sealed record SafetyResponse(
    [property: JsonPropertyName("total")] int Total,
    [property: JsonPropertyName("projects")] List<SafetyProjectEntry> Projects
);

public sealed class MeowLabClient : IDisposable
{
    public const string DefaultBaseUrl = "https://meowlab.fun";
    private readonly HttpClient _http;
    private readonly string _baseUrl;
    private readonly bool _ownsHttp;

    public MeowLabClient(string? baseUrl = null, HttpClient? httpClient = null)
    {
        _baseUrl = (baseUrl ?? DefaultBaseUrl).TrimEnd('/');
        _ownsHttp = httpClient is null;
        _http = httpClient ?? new HttpClient { Timeout = TimeSpan.FromSeconds(10) };
        if (!_http.DefaultRequestHeaders.UserAgent.Any())
        {
            _http.DefaultRequestHeaders.UserAgent.ParseAdd("MeowLab.ServerApi/1.0.0");
        }
    }

    public async Task<ServersResponse?> GetServersAsync(
        string? mode = null,
        string? lang = null,
        string? country = null,
        string? tag = null,
        string? query = null,
        bool? verified = null,
        bool? featured = null,
        bool compact = true,
        int? limit = null,
        int? offset = null,
        CancellationToken ct = default)
    {
        var qs = HttpUtility.ParseQueryString(string.Empty);
        if (!string.IsNullOrWhiteSpace(mode)) qs["mode"] = mode;
        if (!string.IsNullOrWhiteSpace(lang)) qs["lang"] = lang;
        if (!string.IsNullOrWhiteSpace(country)) qs["country"] = country;
        if (!string.IsNullOrWhiteSpace(tag)) qs["tag"] = tag;
        if (!string.IsNullOrWhiteSpace(query)) qs["q"] = query;
        if (verified == true) qs["verified"] = "1";
        if (featured == true) qs["featured"] = "1";
        if (compact) qs["compact"] = "1";
        if (limit is > 0) qs["limit"] = limit.Value.ToString();
        if (offset is > 0) qs["offset"] = offset.Value.ToString();

        var qStr = qs.ToString();
        var url = string.IsNullOrEmpty(qStr) ? $"{_baseUrl}/api/servers" : $"{_baseUrl}/api/servers?{qStr}";
        return await _http.GetFromJsonAsync<ServersResponse>(url, ct);
    }

    public async Task<MeowLabServer?> GetServerBySlugAsync(string slug, string? lang = null, CancellationToken ct = default)
    {
        var res = await GetServersAsync(query: slug, lang: lang, limit: 50, ct: ct);
        return res?.Servers.FirstOrDefault(s => string.Equals(s.Slug, slug, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<SafetyResponse?> GetSafetyIndexAsync(
        string? status = null,
        string? category = null,
        string? slug = null,
        string? query = null,
        CancellationToken ct = default)
    {
        var qs = HttpUtility.ParseQueryString(string.Empty);
        if (!string.IsNullOrWhiteSpace(status)) qs["status"] = status;
        if (!string.IsNullOrWhiteSpace(category)) qs["category"] = category;
        if (!string.IsNullOrWhiteSpace(slug)) qs["slug"] = slug;
        if (!string.IsNullOrWhiteSpace(query)) qs["q"] = query;

        var qStr = qs.ToString();
        var url = string.IsNullOrEmpty(qStr) ? $"{_baseUrl}/api/safety" : $"{_baseUrl}/api/safety?{qStr}";
        return await _http.GetFromJsonAsync<SafetyResponse>(url, ct);
    }

    public async Task<SafetyProjectEntry?> CheckProjectSafetyAsync(string slug, CancellationToken ct = default)
    {
        var res = await GetSafetyIndexAsync(slug: slug, ct: ct);
        return res?.Projects.FirstOrDefault();
    }

    public void Dispose()
    {
        if (_ownsHttp) _http.Dispose();
    }
}
