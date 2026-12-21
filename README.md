# MeowLab Server API & SDK (`meowlab-server-api`)

> Official zero-dependency **JavaScript / TypeScript (npm)** and **Python** client library for the **MeowLab Open API** — instant access to **1,235+ verified online Minecraft servers** and the **MeowLab Project Safety Index** (launchers, mods, clients, servers).

[![API](https://img.shields.io/badge/Live%20API-meowlab.fun%2Fapi-f59e0b?style=flat-square)](https://meowlab.fun/api/)
[![License](https://img.shields.io/badge/License-GPL--3.0-22c55e?style=flat-square)](https://github.com/BANSAFAn/mewolab-server-api)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-blue?style=flat-square)](https://github.com/BANSAFAn/mewolab-server-api)

---

## What is this library?

`meowlab-server-api` is a lightweight SDK designed for **Minecraft launchers** (such as XMCL, Prism forks, custom Electron/Node launchers), **Discord bots**, **web dashboards**, and **community tools**.

Instead of writing manual `fetch()` wrappers, query builders, timeouts, and caching logic, this package gives you:
- **1,235+ real online Minecraft servers** — filterable by access mode (`license` vs `offline`/cracked), country, tags, search query, verified/featured status, pagination, and **15 UI languages**.
- **MeowLab Safety Index** — check whether a Minecraft launcher, mod, client, or server is `verified`, `dangerous`, or `unverified` in one function call.
- **Built-in in-memory TTL cache & request timeouts** — fast responses with zero extra load on your app.
- **Zero runtime dependencies** — uses native `fetch`, supports **ESM + CommonJS + full TypeScript `.d.ts` types**, works in Node.js 18+, Electron, Cloudflare Workers, Bun, Deno, and browsers.

---

## Installation

### npm (via GitHub)
```bash
npm install github:BANSAFAn/mewolab-server-api
```

### GitHub Packages (`@bansafan/meowlab-server-api`)
```bash
npm install @bansafan/meowlab-server-api --registry=https://npm.pkg.github.com
```

### npmjs.com (once published)
```bash
npm install meowlab-server-api
```

### Python (pip)
```bash
pip install "git+https://github.com/BANSAFAn/mewolab-server-api.git#subdirectory=packages/python"
```

---

## Quick Start (JavaScript / TypeScript)

```ts
import {
  getServers,
  getServerBySlug,
  searchServers,
  getSafetyIndex,
  checkProjectSafety,
  createMeowLabClient,
} from 'meowlab-server-api';

// 1. Fetch licensed servers (compact mode, English)
const { total, servers } = await getServers({
  mode: 'license',
  lang: 'en',
  compact: true,
  limit: 20,
});
console.log(`Loaded ${servers.length} of ${total} servers`);

// 2. Fetch offline / non-premium servers
const offline = await getServers({ mode: 'offline', limit: 20, compact: true });

// 3. Look up a single server by slug
const srv = await getServerBySlug('2b2t');
console.log(srv?.ip, srv?.playersOnline);

// 4. Search servers by keyword
const anarchy = await searchServers('anarchy', { limit: 10 });

// 5. Check launcher / mod / server safety status
const safety = await checkProjectSafety('xmcl');
console.log(safety?.status); // "verified" | "dangerous" | "unverified"

// 6. Reusable client with built-in 60s in-memory cache
const client = createMeowLabClient({ lang: 'uk', cacheTtlMs: 60_000 });
const uaServers = await client.getServers({ country: 'UA', limit: 20 });
```

### CommonJS (`require`)
```js
const { getServers, checkProjectSafety } = require('meowlab-server-api');
```

---

## API Reference

| Function | Description |
| :--- | :--- |
| `getServers(options?)` | Fetch servers from `/api/servers` with optional filters (`mode`, `country`, `lang`, `tag`, `q`, `verified`, `featured`, `compact`, `limit`, `offset`). |
| `getServerBySlug(slug, options?)` | Find a single server by its unique slug (e.g. `'2b2t'`, `'hypixel'`). |
| `searchServers(query, options?)` | Shorthand search across server names, IPs, slugs, and tags. |
| `getSafetyIndex(options?)` | Fetch the MeowLab safety index from `/api/safety` (`status`, `category`, `slug`, `q`). |
| `checkProjectSafety(slug, options?)` | Look up safety status (`verified` / `dangerous` / `unverified`) for a single project slug. |
| `createMeowLabClient(config?)` | Create an isolated client with custom `baseUrl`, default `lang`, `timeoutMs`, `cacheTtlMs`, and `clearCache()`. |

---

## Quick Start (Python)

```python
from meowlab_server_api import get_servers, get_server_by_slug, check_project_safety

data = get_servers(mode="license", lang="en", compact=True, limit=10)
print(data["total"], len(data["servers"]))

srv = get_server_by_slug("2b2t")
print(srv["ip"])

safety = check_project_safety("xmcl")
print(safety["status"])
```

---

## Links & License
- **Live Open API Docs (15 languages):** https://meowlab.fun/api/
- **Main Catalog:** https://meowlab.fun
- **License:** GPL-3.0-or-later · Maintained by [MeowLab](https://meowlab.fun) (`BANSAFAn`)
