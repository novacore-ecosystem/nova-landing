import { cache } from "react";
import { createBootstrapLoader, type AppBootstrap } from "@novacore-ecosystem/frontend-foundation";

import { env, serverApiOrigin } from "@/shared/lib/env";

const loader = createBootstrapLoader({
  baseUrl: `${serverApiOrigin()}/api/tenancy`,
  clientKey: env.tenantClientKey,
  timeoutMs: 2000,
});

/**
 * Server-only anonymous read of the tenant bootstrap of a language, cached per request.
 * Resolves to null with no tenant key configured; a failed request serves an empty document
 */
export const getBootstrap = cache(async (language: string): Promise<AppBootstrap | null> => {
  if (!env.tenantClientKey) return null;
  return await loader.load(language);
});

/** Brand name set by the tenant, if any */
export function bootstrapBrand(bootstrap: AppBootstrap | null): string | undefined {
  const value = bootstrap?.settings.brandName;
  return typeof value === "string" && value ? value : undefined;
}

/** Favicon URL set by the tenant, if any */
export function bootstrapFavicon(bootstrap: AppBootstrap | null): string | undefined {
  const value = bootstrap?.settings.faviconUrl;
  return typeof value === "string" && value ? value : undefined;
}
