# Bonam Venkata Chalamayya Institute of Technology & Science Christmas Invitation

Static GitHub Pages site for the Bonam Venkata Chalamayya Institute of Technology & Science Christmas Celebration 2026 invitation.

The public page loads React, Babel, and Tailwind from CDNs, so visitors need an
internet connection. Event settings are read from the Cloudflare Worker and are
updated for all visitors by the authenticated administrator dashboard.

## Cloudflare setup

1. Install Node.js 18+ and run `npm install` in `worker/`.
2. Authenticate Wrangler with `npx wrangler login`.
3. Ensure the Cloudflare account has a `workers.dev` subdomain configured.
   The Worker URL will use `bvcits-event-admin.<account-subdomain>.workers.dev`.
4. Create a KV namespace: `npx wrangler kv namespace create EVENTS`. Copy its
   ID into `worker/wrangler.toml` in place of
   `REPLACE_WITH_CLOUDFLARE_KV_NAMESPACE_ID`.
5. Deploy the API from `worker/` with `npm run deploy`.
6. From `worker/`, run `npm run provision-admin`. It creates an administrator
   ID and strong initial password, stores the username, random salt, and
   password hash as Cloudflare secrets, and prints the credentials once.
7. Set `window.BVCITS_API_URL` in `public-config.js` to the Worker URL shown by
   Wrangler, then push the site files to GitHub Pages.

The Worker restricts browser API access to this GitHub Pages origin, stores
shared event settings in KV, requires a short-lived authenticated session for
updates, hashes passwords with PBKDF2, and limits repeated sign-in attempts.
Never commit Cloudflare secrets or the generated admin password. To rotate the
password, pipe it to `node scripts/provision-admin.js --rotate` from `worker/`;
the script stores only a salted hash in Cloudflare.

## Local API tests

Run `npm test` from `worker/`.
