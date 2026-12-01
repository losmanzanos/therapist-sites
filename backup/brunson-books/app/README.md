# BrunsonWorks Books

Estimates, invoices and simple bookkeeping for BrunsonWorks. One page (`public/books/index.html`) plus one
Cloudflare Pages Function (`functions/books/api/[[path]].js`). Lives at `/books/` on the site.

## What runs where

- **The page** is static. Opened with no API behind it (for example the preview copy), it runs as a demo and
  saves to the browser only.
- **The API** stores everything in one D1 database and job photos in one R2 bucket. Tables are created on the
  first request, so there is no migration step.
- **Customer links** look like `/books/?e=<token>` (estimate) and `/books/?i=<token>` (invoice). Tokens are
  24 random characters. Customers never sign in.

## Setup on Cloudflare (about 20 minutes)

1. Copy `public/books/` and `functions/books/` into the site's repository and push.
2. Workers & Pages > the site's project > Settings > Bindings:
   - D1 database, variable name `DB` (create one named `brunsonworks-books`)
   - R2 bucket, variable name `PHOTOS` (create one named `brunsonworks-books-photos`)
3. Zero Trust > Access > Applications, two self-hosted applications on the site's domain:
   - Path `books/api/public` with one policy, action **Bypass**, include Everyone.
   - Path `books/api` with one policy, action **Allow**, include the owner's email. Sign-in by Google or one-time PIN.
   Copy the second application's **Application Audience (AUD) tag**.
4. Variables and Secrets (Production):

   | Name | What |
   |---|---|
   | `ACCESS_TEAM` | Zero Trust team name (the part before `.cloudflareaccess.com`) |
   | `ACCESS_AUD` | AUD tag from step 3 |
   | `ALLOWED_EMAILS` | Optional second check. Comma-separated emails allowed in |
   | `RESEND_API_KEY` | Secret. Turns on "Send email" |
   | `FROM_EMAIL` | For example `Christopher Brunson <estimates@notify.workwithbrunson.com>` |
   | `OWNER_EMAIL` | Where "opened", "accepted" and "declined" notices go |

   Never set `DEV_OPEN` in production. It turns the login check off and exists only for local testing.
5. Redeploy, open `/books/`, sign in, then fill in Settings (signature, payment instructions, next numbers).

Without `ACCESS_TEAM` and `ACCESS_AUD` the API refuses every private request, so a half-finished setup is
closed, not open.

## Local testing

    npm install
    echo DEV_OPEN=1 > .dev.vars
    npx wrangler pages dev public --port 8788 --d1 DB --r2 PHOTOS

Then open http://127.0.0.1:8788/books/

## Notes

- Signatures are a drawn image plus a typed name and date. Each acceptance is also written to the `events`
  table with the time, IP address and browser, as a record of who signed.
- Two devices open at once: the last save wins, except that a client opening or signing an estimate is never
  overwritten.
- Texting uses the phone's own Messages app (an `sms:` link). Nothing is sent by the server.
