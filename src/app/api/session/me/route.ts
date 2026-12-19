import { cookies } from "next/headers";

import { serverApiOrigin } from "@/shared/lib/env";
import { SESSION_COOKIE, isTokenLive } from "@/shared/lib/server/session";

/** Current visitor profile read with the cookie token; 401 when there is no live session */
export async function GET(): Promise<Response> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!isTokenLive(token)) return Response.json({ success: false }, { status: 401 });

  try {
    const upstream = await fetch(`${serverApiOrigin()}/api/accounts/me`, {
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    return new Response(upstream.body, { status: upstream.status, headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ success: false, message: "Backend is unreachable." }, { status: 502 });
  }
}
