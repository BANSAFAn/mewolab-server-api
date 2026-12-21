use serde::Deserialize;

pub const DEFAULT_BASE_URL: &str = "https://meowlab.fun";

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MeowLabServer {
    pub slug: String,
    pub name: String,
    pub ip: String,
    pub access_mode: String,
    pub country: Option<String>,
    pub players_online: Option<u32>,
    pub players_max: Option<u32>,
    pub verified: Option<bool>,
    pub featured: Option<bool>,
    pub tagline: Option<String>,
    pub description: Option<String>,
    pub tags: Option<Vec<String>>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct ServersResponse {
    pub total: usize,
    pub returned: Option<usize>,
    pub servers: Vec<MeowLabServer>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SafetyProject {
    pub slug: String,
    pub name: String,
    pub category: String,
    pub status: String,
    pub verified: Option<bool>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SafetyResponse {
    pub total: usize,
    pub projects: Vec<SafetyProject>,
}

pub struct MeowLabClient {
    base_url: String,
    http: reqwest::Client,
}

impl Default for MeowLabClient {
    fn default() -> Self {
        Self::new(DEFAULT_BASE_URL)
    }
}

impl MeowLabClient {
    pub fn new(base_url: impl Into<String>) -> Self {
        let base_url = base_url.into().trim_end_matches('/').to_string();
        let http = reqwest::Client::builder()
            .user_agent("MeowLab-Rust-SDK/1.0.0")
            .build()
            .expect("failed to build reqwest client");
        Self { base_url, http }
    }

    pub async fn get_servers(
        &self,
        mode: Option<&str>,
        lang: Option<&str>,
        limit: Option<usize>,
    ) -> Result<ServersResponse, reqwest::Error> {
        let mut params: Vec<(&str, String)> = vec![("compact", "1".into())];
        if let Some(m) = mode {
            params.push(("mode", m.to_string()));
        }
        if let Some(l) = lang {
            params.push(("lang", l.to_string()));
        }
        if let Some(n) = limit {
            params.push(("limit", n.to_string()));
        }
        let url = format!("{}/api/servers", self.base_url);
        self.http.get(url).query(&params).send().await?.error_for_status()?.json().await
    }

    pub async fn check_project_safety(&self, slug: &str) -> Result<Option<SafetyProject>, reqwest::Error> {
        let url = format!("{}/api/safety", self.base_url);
        let res: SafetyResponse = self
            .http
            .get(url)
            .query(&[("slug", slug)])
            .send()
            .await?
            .error_for_status()?
            .json()
            .await?;
        Ok(res.projects.into_iter().next())
    }
}
