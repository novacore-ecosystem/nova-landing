# nova-landing
Reference landing-page site for NovaCore customers: SEO-first, bilingual, driven by WCM data, with the visitor chat widget

## What it is for
A public website template that shows what a customer site built on NovaCore looks like. It is cloned and re-branded per customer who wants NovaCore to host their landing page. Customers who already have their own site do not need it: they embed the NovaCore chat, product-list and article-list widgets instead.

## Scope
**Owns:** the public pages (home, sections, pricing, FAQ), locale routing, SEO metadata, sitemap and robots, the visitor-side chat widget and visitor sign-in.
**Does not own:** writing the content (`nova-wcm`), handling chat conversations as an agent (`nova-cs`), accounts and teams (`nova-account`).

## Place in NovaCore
Delivery plane. Reads site content and bootstrap data from the content service through the gateway; talks to the chat service for visitor chat. Parts that WCM cannot provide yet (pricing, some SEO) are mocks in `src/mocks`.
Status: Mockup for the parts without a backend, working for the rest.

## Stack

- **Framework:** Next.js 15 (App Router), React 18, TypeScript 5.7
- **UI:** [`@novacore/frontend-next-mui`](../common/frontend-nextjs/packages/mui) — the
  client-facing MUI component/theme package in the NovaCore frontend ecosystem
- **Foundation:** [`@novacore/frontend-foundation`](../common/frontend-foundation) — bootstrap
  contract, i18n resolver, HTTP client, permissions engine, shared platform utilities
- **Data:** TanStack Query (client-side interactive data only — see below), Zustand (chat/UI state
  only), Zod, react-hook-form

## Why this looks different from nova-console / nova-wcm

Every other NovaCore Next.js app is an authenticated admin tool: locale is client-side Zustand
state, Bootstrap is fetched client-side after mount, and there's no public SEO surface to protect.
nova-landing is a public, anonymous, SEO-first site, so two things are deliberately different:

- **Locale is a real URL segment** (`/en/...`, `/vi/...`), resolved by `middleware.ts` and
  `src/app/[locale]`, not a client store — search engines need distinct, crawlable, correctly
  server-rendered URLs per locale.
- **Bootstrap/tenant data is read server-side** (Server Components, `generateMetadata`), not via a
  client `useEffect`, so branding/content/SEO are present in the very first response.

Both decisions — and the rest of the architecture's reasoning — are recorded in this repo's
`.wolf/cerebrum.md` Decision Log.

## Structure

```
middleware.ts              locale detection/redirect (Accept-Language -> /{locale}/...)
src/
  app/
    [locale]/               layout (providers, metadata) + pages
    robots.ts, sitemap.ts   SEO metadata routes
    globals.css
  i18n/                     locale contract, server + client translators, en/vi resources
  shared/
    lib/                    env, TanStack Query client, generic helpers
    theme/                  nova-landing's own MUI ThemeConfig
  components/
    landing/                nav/footer + page sections (composable, config/mock-driven)
    seo/                    reusable SEO-safe interactive components (e.g. SeoAccordion) + JSON-LD
    chat/                   the one Chat UI component (everything else in features/chat)
  features/
    chat/                   transport/session/analytics/store — see its own doc comments
    seo/                    LandingPageSeo contract + Next.js Metadata builder
  mocks/                    isolated mock data for capabilities WCM doesn't support yet, each
                             file documenting the real backend/admin work it's standing in for
```

## Commands

```bash
yarn dev         # http://localhost:3000
yarn build
yarn start
yarn lint
yarn typecheck
```

## Mock data & TODOs

nova-wcm (the WCM/CMS admin this app is designed to be driven by) has no page-builder/section
model, shallow SEO fields, and no testimonials/FAQ/pricing content types today. Rather than block
on that, the relevant data is served from `src/mocks/*`, each file documenting exactly what
backend/admin capability it's standing in for via a `// TODO` comment. Swapping a mock for a real
source should only ever require changing that one file.

## Tasks
Open and done work is tracked in `Tasks/README.md`.

## Using it as a template
1. Clone and re-brand: theme, logo, copy and locale files under `src/i18n`.
2. Point it at the tenant: gateway origin and client key in `.env.local`.
3. Replace the mocks in `src/mocks` (`pricing`, `seo`, `landing-page`) as the content service provides each source; they are the only parts not driven by real data.
4. Customers with their own site skip this app and embed the widgets (chat, articles, products, contact form) configured in `nova-wcm` under Integrations.
