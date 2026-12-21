from __future__ import annotations

import json
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

DEFAULT_BASE_URL = "https://meowlab.fun"


def _build_query(params: Dict[str, Any]) -> str:
    clean = {}
    for k, v in params.items():
        if v is None or v == "" or v is False:
            continue
        clean[k] = "1" if v is True else str(v)
    encoded = urllib.parse.urlencode(clean)
    return f"?{encoded}" if encoded else ""


def _fetch_json(url: str, timeout: float = 10.0) -> Dict[str, Any]:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "meowlab-server-api-python/1.0.0",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def get_servers(
    *,
    lang: Optional[str] = None,
    mode: Optional[str] = None,
    country: Optional[str] = None,
    tag: Optional[str] = None,
    verified: Optional[bool] = None,
    featured: Optional[bool] = None,
    compact: Optional[bool] = None,
    q: Optional[str] = None,
    limit: Optional[int] = None,
    offset: Optional[int] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 10.0,
) -> Dict[str, Any]:
    query = _build_query(
        {
            "lang": lang,
            "mode": mode,
            "country": country,
            "tag": tag,
            "verified": verified,
            "featured": featured,
            "compact": compact,
            "q": q,
            "limit": limit,
            "offset": offset,
        }
    )
    return _fetch_json(f"{base_url.rstrip('/')}/api/servers{query}", timeout=timeout)


def get_server_by_slug(
    slug: str,
    *,
    lang: Optional[str] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 10.0,
) -> Optional[Dict[str, Any]]:
    clean = slug.strip().lower()
    if not clean:
        return None
    data = get_servers(q=clean, lang=lang, limit=50, base_url=base_url, timeout=timeout)
    for srv in data.get("servers", []):
        if str(srv.get("slug", "")).lower() == clean:
            return srv
    return None


def search_servers(
    query: str,
    *,
    lang: Optional[str] = None,
    mode: Optional[str] = None,
    limit: Optional[int] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 10.0,
) -> Dict[str, Any]:
    return get_servers(
        q=query.strip(),
        lang=lang,
        mode=mode,
        limit=limit,
        base_url=base_url,
        timeout=timeout,
    )


def get_safety_index(
    *,
    status: Optional[str] = None,
    category: Optional[str] = None,
    slug: Optional[str] = None,
    q: Optional[str] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 10.0,
) -> Dict[str, Any]:
    query = _build_query(
        {
            "status": status,
            "category": category,
            "slug": slug,
            "q": q,
        }
    )
    return _fetch_json(f"{base_url.rstrip('/')}/api/safety{query}", timeout=timeout)


def check_project_safety(
    slug: str,
    *,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 10.0,
) -> Optional[Dict[str, Any]]:
    clean = slug.strip().lower()
    if not clean:
        return None
    data = get_safety_index(slug=clean, base_url=base_url, timeout=timeout)
    projects = data.get("projects", [])
    return projects[0] if projects else None


__all__ = [
    "DEFAULT_BASE_URL",
    "get_servers",
    "get_server_by_slug",
    "search_servers",
    "get_safety_index",
    "check_project_safety",
]
