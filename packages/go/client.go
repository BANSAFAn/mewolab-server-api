package meowlab

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const DefaultBaseURL = "https://meowlab.fun"

type Server struct {
	Slug          string   `json:"slug"`
	Name          string   `json:"name"`
	IP            string   `json:"ip"`
	AccessMode    string   `json:"accessMode"`
	Country       string   `json:"country,omitempty"`
	PlayersOnline int      `json:"playersOnline,omitempty"`
	PlayersMax    int      `json:"playersMax,omitempty"`
	Verified      bool     `json:"verified,omitempty"`
	Featured      bool     `json:"featured,omitempty"`
	Tagline       string   `json:"tagline,omitempty"`
	Description   string   `json:"description,omitempty"`
	Tags          []string `json:"tags,omitempty"`
}

type ServersResponse struct {
	Total    int      `json:"total"`
	Returned int      `json:"returned"`
	Servers  []Server `json:"servers"`
}

type SafetyProject struct {
	Slug     string `json:"slug"`
	Name     string `json:"name"`
	Category string `json:"category"`
	Status   string `json:"status"`
	Verified bool   `json:"verified,omitempty"`
}

type SafetyResponse struct {
	Total    int             `json:"total"`
	Projects []SafetyProject `json:"projects"`
}

type ServersOptions struct {
	Mode     string
	Lang     string
	Country  string
	Tag      string
	Query    string
	Verified bool
	Featured bool
	Compact  bool
	Limit    int
	Offset   int
}

type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

func NewClient(baseURL string) *Client {
	if strings.TrimSpace(baseURL) == "" {
		baseURL = DefaultBaseURL
	}
	return &Client{
		BaseURL: strings.TrimRight(baseURL, "/"),
		HTTPClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

func (c *Client) GetServers(ctx context.Context, opts ServersOptions) (*ServersResponse, error) {
	q := url.Values{}
	if opts.Mode != "" {
		q.Set("mode", opts.Mode)
	}
	if opts.Lang != "" {
		q.Set("lang", opts.Lang)
	}
	if opts.Country != "" {
		q.Set("country", opts.Country)
	}
	if opts.Tag != "" {
		q.Set("tag", opts.Tag)
	}
	if opts.Query != "" {
		q.Set("q", opts.Query)
	}
	if opts.Verified {
		q.Set("verified", "1")
	}
	if opts.Featured {
		q.Set("featured", "1")
	}
	if opts.Compact {
		q.Set("compact", "1")
	}
	if opts.Limit > 0 {
		q.Set("limit", strconv.Itoa(opts.Limit))
	}
	if opts.Offset > 0 {
		q.Set("offset", strconv.Itoa(opts.Offset))
	}

	endpoint := c.BaseURL + "/api/servers"
	if enc := q.Encode(); enc != "" {
		endpoint += "?" + enc
	}

	var out ServersResponse
	if err := c.getJSON(ctx, endpoint, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (c *Client) CheckProjectSafety(ctx context.Context, slug string) (*SafetyProject, error) {
	q := url.Values{}
	q.Set("slug", strings.TrimSpace(strings.ToLower(slug)))
	endpoint := c.BaseURL + "/api/safety?" + q.Encode()

	var out SafetyResponse
	if err := c.getJSON(ctx, endpoint, &out); err != nil {
		return nil, err
	}
	if len(out.Projects) == 0 {
		return nil, nil
	}
	return &out.Projects[0], nil
}

func (c *Client) getJSON(ctx context.Context, endpoint string, dst any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "MeowLab-Go-SDK/1.0.0")

	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("meowlab api http %d for %s", resp.StatusCode, endpoint)
	}
	return json.NewDecoder(resp.Body).Decode(dst)
}
