import { type NextRequest } from "next/server";

import { serverApiOrigin } from "@/shared/lib/env";
import { appSession } from "@/shared/lib/server/session";

interface LoginEnvelope {
  success?: boolean;
  data?: unknown;
}

/** Exchanges visitor credentials with accounts and stores the tokens in httpOnly cookies */
export async function POST(request: NextRequest): Promise<Response> {
  const origin = serverApiOrigin();
  if (!origin) return Response.json({ success: false, message: "API proxy is not configured." }, { status: 500 });

  let upstream: Response;
  try {
    upstream = await fetch(`${origin}/api/accounts/auth/login`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "accept-language": request.headers.get("accept-language") ?? "en",
        "x-tenant-client-key": request.headers.get("x-tenant-client-key") ?? "",
        "x-app-key": request.headers.get("x-app-key") ?? "",
      },
      body: await request.text(),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return Response.json({ success: false, message: "Backend is unreachable." }, { status: 502 });
  }

  const envelope = (await upstream.json().catch(() => null)) as LoginEnvelope | null;
  const cookies = upstream.ok ? appSession.signIn(envelope?.data) : null;
  if (!cookies) {
    return Response.json(envelope ?? { success: false }, {
      status: upstream.ok ? 401 : upstream.status,
    });
  }

  const response = Response.json({ success: true, data: {} });
  for (const cookie of cookies)
    response.headers.append("set-cookie", cookie);
  return response;
}
