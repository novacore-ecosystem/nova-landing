const DEFAULT_SITE_URL = "http://localhost:3000";
/** Local gateway origin, used only when the server-only `API_BASE_URL` is unset outside production. */
const DEV_GATEWAY_ORIGIN = "http://localhost:5000";

/** Accepts a scheme-less `host:port` (easy to write in a `.env`) — without a scheme axios/SignalR treat the value as a relative or invalid URL and every request silently fails. */
function withScheme(value: string): string {
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `http://${value}`;
}

/**
 * Backend gateway origin (no path) from the server-only `API_BASE_URL`, read at call time so it
 * follows the runtime environment. Server code only — the browser reaches the backend through the
 * `/api/*` proxy and never sees this value. Empty when unconfigured in production.
 */
export function serverApiOrigin(): string {
  const configured = process.env.API_BASE_URL?.trim();
  if (configured) return withScheme(configured).replace(/\/+$/, "");
  return process.env.NODE_ENV === "production" ? "" : DEV_GATEWAY_ORIGIN;
}

/**
 * The ChatHub SignalR endpoint is a WebSocket, which a Next.js server cannot proxy, so the browser
 * connects to the gateway directly — the one place a backend origin is browser-visible. Set
 * `NEXT_PUBLIC_CHAT_HUB_URL` per environment (inlined at build time); the fallback only serves
 * local dev. The YARP gateway forwards hub routes at their untouched path (no `/api` prefix).
 */
function chatHubUrl(): string {
  const configured = process.env.NEXT_PUBLIC_CHAT_HUB_URL;
  if (configured) return withScheme(configured);
  return process.env.NODE_ENV === "production" ? "" : `${DEV_GATEWAY_ORIGIN}/hubs/chat`;
}

export const env = {
  /** Browser: the same-origin `/api` proxy. Server: the gateway directly (server-to-server, no self-hop). */
  apiBaseUrl: typeof window === "undefined" ? `${serverApiOrigin()}/api` : "/api",
  /** This app's own canonical origin, no trailing slash — the base for absolute SEO/OG URLs. Server-only; read when pages are prerendered (build), so set it for `next build`. */
  siteUrl: withScheme(process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, ""),
  /**
   * nova-landing's TenantClient public key (X-Tenant-Client-Key header) for the anonymous
   * Bootstrap fetch — deployment config, not a per-user secret. See shared/lib/bootstrap/.
   */
  tenantClientKey: process.env.NEXT_PUBLIC_TENANT_CLIENT_KEY ?? "",
  /**
   * This App's stable Code (`X-App-Key` login/register/refresh-token header — see Auth's
   * `LoginHandler.ResolveAppAsync`, same requirement nova-wcm's env module documents). Required
   * for login/refresh to resolve which App a session belongs to.
   */
  appCode: process.env.NEXT_PUBLIC_APP_CODE ?? "",
  chatHubUrl: chatHubUrl(),
  /** Review mode: the guest widget talks to an in-memory transport instead of the chat service */
  chatMock: process.env.NEXT_PUBLIC_CHAT_MOCK === "true",
} as const;
