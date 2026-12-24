import type { NextConfig } from "next";

/** Origins of host pages allowed to frame /embed/*, comma separated; "*" allows any */
const embedOrigins = (process.env.NEXT_PUBLIC_EMBED_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const frameAncestors = embedOrigins.includes("*") ? "*" : ["'self'", ...embedOrigins].join(" ");

const nextConfig: NextConfig = {
  transpilePackages: ["@novacore-ecosystem/frontend-next-mui", "@novacore-ecosystem/frontend-foundation"],
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors}` }],
      },
    ];
  },
};

export default nextConfig;
