package fun.meowlab.api;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.StringJoiner;

public final class MeowLabClient {
    public static final String DEFAULT_BASE_URL = "https://meowlab.fun";

    private final String baseUrl;
    private final HttpClient http;

    public MeowLabClient() {
        this(DEFAULT_BASE_URL);
    }

    public MeowLabClient(String baseUrl) {
        this.baseUrl = (baseUrl == null || baseUrl.isBlank() ? DEFAULT_BASE_URL : baseUrl).replaceAll("/+$", "");
        this.http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    public String getServersJson(Map<String, String> params) throws IOException, InterruptedException {
        return getJson("/api/servers", params);
    }

    public String getServersJson(String mode, String lang, int limit, int offset) throws IOException, InterruptedException {
        Map<String, String> params = new LinkedHashMap<>();
        if (mode != null && !mode.isBlank()) params.put("mode", mode);
        if (lang != null && !lang.isBlank()) params.put("lang", lang);
        if (limit > 0) params.put("limit", String.valueOf(limit));
        if (offset > 0) params.put("offset", String.valueOf(offset));
        params.put("compact", "1");
        return getServersJson(params);
    }

    public String searchServersJson(String query, String lang, int limit) throws IOException, InterruptedException {
        Map<String, String> params = new LinkedHashMap<>();
        if (query != null && !query.isBlank()) params.put("q", query);
        if (lang != null && !lang.isBlank()) params.put("lang", lang);
        if (limit > 0) params.put("limit", String.valueOf(limit));
        params.put("compact", "1");
        return getServersJson(params);
    }

    public String getSafetyIndexJson(Map<String, String> params) throws IOException, InterruptedException {
        return getJson("/api/safety", params);
    }

    public String checkProjectSafetyJson(String slug) throws IOException, InterruptedException {
        Map<String, String> params = new LinkedHashMap<>();
        if (slug != null && !slug.isBlank()) params.put("slug", slug);
        return getSafetyIndexJson(params);
    }

    private String getJson(String path, Map<String, String> params) throws IOException, InterruptedException {
        StringBuilder url = new StringBuilder(baseUrl).append(path);
        if (params != null && !params.isEmpty()) {
            StringJoiner sj = new StringJoiner("&");
            for (Map.Entry<String, String> e : params.entrySet()) {
                if (e.getValue() == null || e.getValue().isBlank()) continue;
                sj.add(URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "="
                        + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8));
            }
            if (sj.length() > 0) url.append('?').append(sj);
        }

        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url.toString()))
                .timeout(Duration.ofSeconds(10))
                .header("Accept", "application/json")
                .header("User-Agent", "MeowLab-Java-SDK/1.0.0")
                .GET()
                .build();

        HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (res.statusCode() < 200 || res.statusCode() >= 300) {
            throw new IOException("MeowLab API HTTP " + res.statusCode() + " for " + url);
        }
        return res.body();
    }
}
