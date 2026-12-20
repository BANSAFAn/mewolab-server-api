# MeowLab Server API (`mewolab-server-api`)

[![Website](https://img.shields.io/badge/Website-meowlab.fun-f59e0b?style=for-the-badge)](https://meowlab.fun)
[![Live API](https://img.shields.io/badge/Open_API-meowlab.fun%2Fapi%2Fservers-22c55e?style=for-the-badge)](https://meowlab.fun/api/servers)
[![API Docs](https://img.shields.io/badge/Docs-meowlab.fun%2Fapi-38bdf8?style=for-the-badge)](https://meowlab.fun/api/)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-181717?style=for-the-badge)](https://github.com/BANSAFAn/meowproject/blob/main/LICENSE)

Dedicated Minecraft server catalog repository and Git submodule for **[MeowLab](https://meowlab.fun)** (`BANSAFAn/meowproject`).

Contains **1,235 real, verified, online Minecraft Java & Cross-Play servers** (both **Licensed / Microsoft** and **Offline / Cracked**) ready for Minecraft launchers (such as XMCL, Prism forks, custom launchers), websites, and Discord bots.

## Files

```text
mewolab-server-api/
├── data/
│   ├── servers.json          # Full catalog (1,235 real servers)
│   ├── servers-license.json  # Licensed (Microsoft) servers only
│   ├── servers-offline.json  # Cracked / Offline servers only
│   └── meta.json             # Summary counts & update timestamp
└── README.md
```

## Public API Usage

Served globally via Cloudflare Edge with CORS (`*`) and zero authentication:

```bash
# All servers (compact)
curl "https://meowlab.fun/api/servers?compact=1"

# Licensed (Microsoft) servers with pagination
curl "https://meowlab.fun/api/servers?mode=license&limit=50&offset=0&compact=1"

# Cracked / Offline servers localized in Ukrainian
curl "https://meowlab.fun/api/servers?mode=offline&lang=uk&compact=1"

# Search by name, IP, or tag
curl "https://meowlab.fun/api/servers?q=skyblock&compact=1"
```

## Query Parameters

| Parameter | Values | Description |
| :--- | :--- | :--- |
| `mode` | `license` \| `offline` | Filter by Microsoft license vs. offline/cracked access |
| `lang` | `uk`, `en`, `de`, `pl`, ... (15 langs) | Localize tagline/description when available |
| `country` | `UA`, `US`, `GB`, `DE`, `PL`, ... | Filter by ISO country code |
| `tag` | `survival`, `skyblock`, `pvp`, ... | Filter by gameplay tag |
| `q` | string | Free-text search across name, IP, slug, and tags |
| `verified` | `1` \| `true` | Return only curated/verified servers |
| `featured` | `1` \| `true` | Return flagship MeowLab catalog servers |
| `limit` | number (1–1500) | Limit number of returned servers |
| `offset` | number | Pagination offset |
| `compact` | `1` \| `true` | Strip extra `locales` object for smaller JSON |

## Server Entry Schema

```json
{
  "slug": "hypixel",
  "name": "Hypixel Network",
  "shortName": "Hypixel",
  "ip": "mc.hypixel.net",
  "host": "mc.hypixel.net",
  "port": 25565,
  "accessMode": "license",
  "verified": true,
  "featured": true,
  "country": "US",
  "platforms": ["Java Edition"],
  "tags": ["Minigames", "SkyBlock", "BedWars"],
  "icon": "https://meowlab.fun/projects/hypixel/icon.png",
  "website": "https://hypixel.net",
  "url": "https://meowlab.fun/project/hypixel/",
  "onlineHint": 32000,
  "tagline": "The largest Minecraft minigames and SkyBlock network.",
  "description": "..."
}
```
