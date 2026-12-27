import { type NextRequest } from "next/server";

import { serverApiOrigin } from "@/shared/lib/env";
import { appSession, cookieReader } from "@/shared/lib/server/session";

/** Current visitor profile read with the cookie token; 401 when there is no live session */
export async function GET(request: NextRequest): Promise<Response> {
  const send = async (accessToken?: string) => {
    if (!accessToken)
      return Response.json({ success: false }, { status: 401 });

    const upstream = await fetch(`${serverApiOrigin()}/api/accounts/me`, {
      headers: {
        authorization: `Bearer ${accessToken}`,
        accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  };

  try {
    return await appSession.run(
      cookieReader(request.cookies),
      request.headers,
      send);
  } catch {
    return Response.json(
      { success: false, message: "Backend is unreachable." },
      { status: 502 });
  }
}
