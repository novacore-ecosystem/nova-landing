import type { ReactNode } from "react";

export const metadata = { robots: { index: false, follow: false } };

/** Embedded modules render outside the localized site: no header, no locale, no indexing */
export default function EmbedLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
