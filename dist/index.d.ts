export type ServerAccessMode = 'license' | 'offline';
export type SafetyStatus = 'verified' | 'dangerous' | 'unverified';
export type MeowLabLang =
  | 'uk' | 'en' | 'de' | 'pl' | 'be' | 'kk' | 'cs'
  | 'ro' | 'mo' | 'hu' | 'fr' | 'es' | 'tr' | 'zh' | 'ja';

export interface ServerLocaleText {
  tagline?: string;
  description?: string;
}

export interface MeowLabServer {
  slug: string;
  name: string;
  shortName?: string;
  ip: string;
  port?: number;
  accessMode: ServerAccessMode;
  licenseRequired?: boolean;
  country?: string;
  versions?: string[];
  playersOnline?: number;
  playersMax?: number;
  verified?: boolean;
  featured?: boolean;
  tags?: string[];
  icon?: string;
  website?: string;
  tagline?: string;
  description?: string;
  locales?: Record<string, ServerLocaleText>;
  source?: string;
}

export interface ServersResponse {
  ok?: boolean;
  updatedAt?: string;
  total: number;
  returned?: number;
  filters?: Record<string, string | number | boolean>;
  servers: MeowLabServer[];
}

export interface SafetyProjectEntry {
  slug: string;
  name: string;
  category: string;
  status: SafetyStatus;
  verified?: boolean;
  dangerReason?: string;
  url?: string;
}

export interface SafetyResponse {
  ok?: boolean;
  updatedAt?: string;
  total: number;
  filters?: Record<string, string>;
  projects: SafetyProjectEntry[];
}

export interface RequestOptions {
  baseUrl?: string;
  timeoutMs?: number;
  cacheTtlMs?: number;
  noCache?: boolean;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export interface GetServersOptions extends RequestOptions {
  lang?: MeowLabLang | string;
  mode?: ServerAccessMode;
  country?: string;
  tag?: string;
  verified?: boolean;
  featured?: boolean;
  compact?: boolean;
  q?: string;
  limit?: number;
  offset?: number;
}

export interface GetSafetyOptions extends RequestOptions {
  status?: SafetyStatus;
  category?: string;
  slug?: string;
  q?: string;
}

export interface MeowLabClientConfig {
  baseUrl?: string;
  lang?: MeowLabLang | string;
  timeoutMs?: number;
  cacheTtlMs?: number;
  headers?: Record<string, string>;
}

export interface MeowLabClient {
  getServers(options?: GetServersOptions): Promise<ServersResponse>;
  getServerBySlug(slug: string, options?: GetServersOptions): Promise<MeowLabServer | null>;
  searchServers(query: string, options?: GetServersOptions): Promise<ServersResponse>;
  getSafetyIndex(options?: GetSafetyOptions): Promise<SafetyResponse>;
  checkProjectSafety(slug: string, options?: GetSafetyOptions): Promise<SafetyProjectEntry | null>;
  clearCache(): void;
}

export declare const DEFAULT_BASE_URL: string;
export declare function createMeowLabClient(config?: MeowLabClientConfig): MeowLabClient;
export declare function getServers(options?: GetServersOptions): Promise<ServersResponse>;
export declare function getServerBySlug(slug: string, options?: GetServersOptions): Promise<MeowLabServer | null>;
export declare function searchServers(query: string, options?: GetServersOptions): Promise<ServersResponse>;
export declare function getSafetyIndex(options?: GetSafetyOptions): Promise<SafetyResponse>;
export declare function checkProjectSafety(slug: string, options?: GetSafetyOptions): Promise<SafetyProjectEntry | null>;

declare const _default: {
  DEFAULT_BASE_URL: string;
  createMeowLabClient: typeof createMeowLabClient;
  getServers: typeof getServers;
  getServerBySlug: typeof getServerBySlug;
  searchServers: typeof searchServers;
  getSafetyIndex: typeof getSafetyIndex;
  checkProjectSafety: typeof checkProjectSafety;
};
export default _default;
