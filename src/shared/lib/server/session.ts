import {
  createAppSession,
  type CookieReader,
} from "@novacore-ecosystem/frontend-next/session";

import { serverApiOrigin } from "@/shared/lib/env";

/** Cookie holding the access token; httpOnly, so only server code reads it */
export const SESSION_COOKIE = "NovaLandingSession";

export const appSession = createAppSession({
  gatewayUrl: serverApiOrigin(),
  authPath: "/api/accounts",
  sessionCookie: SESSION_COOKIE,
  refreshCookie: "NovaLandingRefresh",
  clientKey: process.env.NEXT_PUBLIC_TENANT_CLIENT_KEY,
  appCode: process.env.NEXT_PUBLIC_APP_CODE,
  secureCookies: process.env.NODE_ENV === "production",
});

export function cookieReader(jar: {
  get(name: string): { value: string } | undefined;
}): CookieReader {
  return name => jar.get(name)?.value;
}
