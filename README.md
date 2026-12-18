## Ranch inquiry activation

Owner-confirmed recipient: 5diamondranches@gmail.com. POST /api/contact validates
fields, rejects a hidden honeypot, and sends through Resend with the visitor as
Reply-To. Same-origin checks, bounded request sizes, timeouts and idempotent
retries remain. Turnstile has been removed at the owner's request; there is no
CAPTCHA or Cloudflare account requirement. The honeypot is basic protection and
does not stop all automated abuse.

Set RESEND_API_KEY and CONTACT_FROM_EMAIL in Vercel, using a verified sender
domain. See .env.example. Rebuild after configuration because form availability
is resolved at build time. Without credentials, submission is disabled and the
direct email fallback remains visible. Do not use the recipient Gmail as sender.
Use an existing or free Resend account; obtain approval before any paid upgrade.

Before launch, test a real inquiry with authorization to email the owner, verify
Gmail Inbox/Spam receipt and Reply-To, and check provider delivery logs. Test
mobile inputs, retained entries on failure, duplicate retries and quota errors.
API acceptance alone does not prove inbox delivery. There is no lead database
or durable background retry queue. Consider hosting rate limits or stronger spam
protection if abuse appears. No account, DNS change, deployment or real email
has been created by this implementation.

# Five Diamonds Ranches — Vercel / Next.js

The current expanded website uses standard Next.js commands:

```sh
npm ci
npm run dev
npm run build
npm start
npm test
```

Use Node.js 22.13 or later. `vercel.json` selects the Next.js framework,
`npm ci`, `npm run build`, and `.next` output. Vercel should build the repository
root. No DNS changes or Sites publishing are needed.

The website is preserved from commit `0e88368`. GitHub main (`bf1e891`) has an
older landing page; use the expanded site's history when reviewing or pushing
this fix. Do not reset the website to GitHub main.

Legacy Vinext / Cloudflare starter files and dependencies remain for reference;
they are not used by the Next.js commands. TypeScript excludes only their build
plugin, worker, generated declarations, unused D1 adapter and examples. All
website pages, components, hooks and libraries still receive strict type checks.
The rendered HTML test starts the real Next.js production server, checks every
page and its local assets; UI CSS checks read `.next/static`.

The starter documentation below describes the former Sites runtime.

---

# vinext-starter

A clean full-stack starter running on [vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1 and Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`
- Linux with `flock`, `curl`, and GNU `timeout`

## Sites Lifecycle

The Sites lifecycle CLI runs the locked dependency install before returning this checkout. Edit the source under `app/`, then checkpoint when a coherent milestone is ready to inspect or share. The remote Sites builder runs `npm run build` against the pushed commit. Do not repeat install or build as a normal pre-checkpoint step.

This starter does not use `wrangler.jsonc`.

`install:ci` is intentionally a single, non-retrying `npm ci`. It refuses a concurrent install for the same project, consumes a matching image-seeded npm cache with `--prefer-offline` while retaining registry fallback for a missing cache object, otherwise downloads and verifies the complete vinext tarball recorded in `package-lock.json`, limits npm to one socket, and terminates a stalled install. `build` applies a short timeout. These helpers target Linux and use GNU `timeout`; they are not native macOS scripts.

Scripts that need writable project-scoped home, npm, XDG, and temporary paths use `scripts/sites-env.sh`. The `dev` and `start` scripts honor the caller's runtime environment and keep Wrangler logs inside the checkout. The generated `.sites-runtime/` directory is disposable and ignored by Git.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from `oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive `oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty `name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by `oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send anonymous visitors through Sign in with ChatGPT.
- In a Server Component, start sign-in with `<a href={chatGPTSignInPath(returnTo)} target="_top">`. The auth helper module is server-only; do not import it into a Client Component.
- Do not use `fetch`, XHR, a client-side router, or a framework link that can prefetch the sign-in route. SIWC must start as a top-level navigation.
- Never request the AuthAPI authorization endpoint directly. The dispatch-owned `/signin-with-chatgpt` route must start the SIWC flow.
- Use `chatGPTSignOutPath(returnTo)` for browser sign-out links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the OAuth cookies, and identity header injection. Do not implement app routes for those reserved paths. Routes that do not import and call the helper remain anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the Sites hosting platform's access policy controls for workspace-wide restrictions, or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write actions tied to the current ChatGPT user. Leave public content anonymous.

## Diagnostic Commands

- `npm run install:ci`: perform the one bounded lockfile install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build the deployable Sites artifact
- `npm run start`: start the built Vinext application
- `npm test`: build and verify the rendered development-preview metadata
- `npm run db:generate`: generate Drizzle migrations after schema changes

Use build commands for targeted diagnosis after a remote failure, not as part of the normal checkpoint path.

The timeout defaults can be overridden for a controlled canary with `SITES_INSTALL_TIMEOUT`, `SITES_INSTALL_KILL_AFTER`, `SITES_BUILD_TIMEOUT`, and `SITES_BUILD_KILL_AFTER`. A timeout fails the command; the helpers never retry an unchanged install or build.

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)

### Public demo checkout

To rehearse checkout, set `STRIPE_TEST_SECRET_KEY` in a Vercel environment without a live key and deploy. Open `/order`, choose a beef share, add preferences, select **Review my order**, and select **Pay deposit**. Stripe collects the buyer’s name, email, full billing address, and U.S. shipping address before payment. Complete Stripe Checkout with `4242 4242 4242 4242`, a future expiration date, and any three-digit CVC. Verify the confirmation page and the payment in the Stripe sandbox.

The Stripe line item shows preparation and timing. Detailed selections and special instructions appear near the payment button. In the Stripe sandbox, open a completed payment and look at **Description** for the line-by-line order summary. The full details are retained on the Checkout Session and are available to the optional ranch email webhook. Stripe collects the buyer’s contact and address details and links the Customer to the payment. This workflow only needs `STRIPE_TEST_SECRET_KEY`.

To accept real payments, set `STRIPE_LIVE_SECRET_KEY` in Vercel Production and redeploy. Use a live server key with access to create and retrieve Checkout Sessions. Confirm that the production order page opens a live Checkout Session. Remove the live key and redeploy to fall back to sandbox checkout if a test key is configured.

The ranch email webhook is optional. To enable it for live payments, subscribe the live Stripe endpoint at `/api/stripe/webhook` to `checkout.session.completed`, set `STRIPE_LIVE_WEBHOOK_SECRET` in Production, and ensure contact email is configured. Leave `STRIPE_TEST_WEBHOOK_SECRET` unset for a Stripe-only handoff.
