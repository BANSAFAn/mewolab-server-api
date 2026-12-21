# MeowLab Server API & Multi-Language SDK (`meowlab-server-api`)

> Official multi-language client libraries & Docker image for the **MeowLab Open API** — instant access to **1,235+ real online Minecraft servers** (licensed & offline, 15 languages) and the **MeowLab Project Safety Index** (launchers, mods, clients, servers).

[![API](https://img.shields.io/badge/Live%20API-meowlab.fun%2Fapi-f59e0b?style=flat-square)](https://meowlab.fun/api/)
[![License](https://img.shields.io/badge/License-GPL--3.0-22c55e?style=flat-square)](https://github.com/BANSAFAn/mewolab-server-api)
[![Languages](https://img.shields.io/badge/SDKs-JS%2FTS%20%7C%20Python%20%7C%20C%23%20%7C%20Java%20%7C%20Go%20%7C%20Rust%20%7C%20Docker-3b82f6?style=flat-square)](https://github.com/BANSAFAn/mewolab-server-api)

---

## Supported Package Registries & Languages

| Ecosystem | Package / Image | Install / Run |
| :--- | :--- | :--- |
| **npm** (JS / TS) | `@bansafan/meowlab-server-api` | `npm install github:BANSAFAn/mewolab-server-api` |
| **pnpm** (JS / TS) | `@bansafan/meowlab-server-api` | `pnpm add github:BANSAFAn/mewolab-server-api` |
| **Docker** (GHCR) | `ghcr.io/bansafan/meowlab-server-api` | `docker run -p 3000:3000 ghcr.io/bansafan/meowlab-server-api:latest` |
| **NuGet** (C# / .NET 8) | `MeowLab.ServerApi` | `dotnet add package MeowLab.ServerApi` (GitHub NuGet) |
| **Apache Maven** (Java / Kotlin) | `fun.meowlab:meowlab-server-api:1.0.0` | Maven / Gradle via GitHub Packages |
| **Python** (pip) | `meowlab-server-api` | `pip install "git+https://github.com/BANSAFAn/mewolab-server-api.git#subdirectory=packages/python"` |
| **Go** | `github.com/BANSAFAn/mewolab-server-api/packages/go` | `go get github.com/BANSAFAn/mewolab-server-api/packages/go` |
| **Rust** (Cargo) | `meowlab-server-api` | `cargo add --git https://github.com/BANSAFAn/mewolab-server-api` |

---

## 1. JavaScript / TypeScript (`npm` / `pnpm`)

```bash
# pnpm
pnpm add github:BANSAFAn/mewolab-server-api
# or npm
npm install github:BANSAFAn/mewolab-server-api
# or GitHub Packages
pnpm add @bansafan/meowlab-server-api --registry=https://npm.pkg.github.com
```

```ts
import { getServers, getServerBySlug, checkProjectSafety, createMeowLabClient } from 'meowlab-server-api';

const { total, servers } = await getServers({ mode: 'license', lang: 'en', compact: true, limit: 20 });
const srv = await getServerBySlug('2b2t');
const safety = await checkProjectSafety('xmcl');
const client = createMeowLabClient({ lang: 'uk', cacheTtlMs: 60_000 });
```

---

## 2. Docker (Self-Hosted Local Mirror / Proxy)

Run a lightweight Alpine container serving all 1,235+ servers locally with full filtering (`?mode=`, `?lang=`, `?country=`, `?q=`, `?limit=`, `?compact=1`):

```bash
docker run -d -p 3000:3000 --name meowlab-api ghcr.io/bansafan/meowlab-server-api:latest
curl "http://localhost:3000/api/servers?mode=license&limit=10&compact=1"
```

---

## 3. C# / .NET (`NuGet`)

```bash
dotnet nuget add source https://nuget.pkg.github.com/BANSAFAn/index.json --name github
dotnet add package MeowLab.ServerApi
```

```csharp
using MeowLab.ServerApi;

using var client = new MeowLabClient();
var res = await client.GetServersAsync(mode: "license", lang: "en", limit: 20);
var safety = await client.CheckProjectSafetyAsync("xmcl");
```

---

## 4. Java / Kotlin (`Apache Maven`)

```xml
<repository>
  <id>github</id>
  <url>https://maven.pkg.github.com/BANSAFAn/mewolab-server-api</url>
</repository>

<dependency>
  <groupId>fun.meowlab</groupId>
  <artifactId>meowlab-server-api</artifactId>
  <version>1.0.0</version>
</dependency>
```

```java
import fun.meowlab.api.MeowLabClient;

var client = new MeowLabClient();
String serversJson = client.getServersJson("license", "en", 20, 0);
String safetyJson = client.checkProjectSafetyJson("xmcl");
```

---

## 5. Python (`pip`)

```python
from meowlab_server_api import get_servers, get_server_by_slug, check_project_safety

data = get_servers(mode="license", lang="en", compact=True, limit=10)
srv = get_server_by_slug("2b2t")
safety = check_project_safety("xmcl")
```

---

## 6. Go

```go
package main

import (
    "context"
    "fmt"
    meowlab "github.com/BANSAFAn/mewolab-server-api/packages/go"
)

func main() {
    client := meowlab.NewClient("")
    res, _ := client.GetServers(context.Background(), meowlab.ServersOptions{Mode: "license", Limit: 10, Compact: true})
    fmt.Println(res.Total, len(res.Servers))
}
```

---

## 7. Rust (`Cargo`)

```toml
[dependencies]
meowlab-server-api = { git = "https://github.com/BANSAFAn/mewolab-server-api" }
```

```rust
let client = meowlab_server_api::MeowLabClient::default();
let res = client.get_servers(Some("license"), Some("en"), Some(10)).await?;
```

---

## Links & License
- **Live Open API Docs (15 languages):** https://meowlab.fun/api/
- **Main Catalog:** https://meowlab.fun
- **License:** GPL-3.0-or-later · Maintained by [MeowLab](https://meowlab.fun) (`BANSAFAn`)
