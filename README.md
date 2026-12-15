# NEX API

Proprietary Veyro API platform for Infinite Flight community events and IFATC featured-airport schedules.

- API base URL: https://nex.veyro-group.com/v1
- Next.js App Router + TypeScript + Supabase Auth/Postgres
- Developer portal authentication: Infinite Flight OAuth 2.0 Authorization Code + PKCE (S256), with server-side confidential-client exchange.
- Confidential API clients use Client ID + Secret and 12-hour NEX tokens.
- Public API clients use Authorization Code + PKCE (S256), without a client secret.
- Scopes: events, atc-schedule.
- Developer portal and admin-managed calendar/schedule data.

## Setup

Copy .env.example to .env.local. Requires Node.js 22+. Configure `IF_CLIENT_ID`, `IF_CLIENT_SECRET` and the exact registered `IF_REDIRECT_URI` for your Infinite Flight confidential OAuth client. The callback is `https://nex.veyro-group.com/auth/infinite-flight/callback`. Apply all Supabase migrations before deploying. Generate NEX_TOKEN_PEPPER and NEX_ENCRYPTION_KEY with `openssl rand -base64 32`. The encryption key must decode to 32 bytes. Never expose Supabase secret keys, Infinite Flight client secrets, Discord bot tokens, token peppers or encryption keys to the browser.

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## First administrator

Sign in through Infinite Flight first, then find the newly created or linked UUID in Supabase Auth and manually promote it in the SQL editor:

```sql
UPDATE public.profiles SET is_admin = true WHERE id = 'AUTH-USER-UUID';
```

Never assign admin from user-editable metadata. Existing NEX accounts are linked to the matching verified Infinite Flight Community username on first IF sign-in; ambiguous matches are rejected and must be resolved manually.

## API authentication

POST /v1/login accepts confidential API-client credentials in a JSON body (not GET query parameters, which leak into logs/history/referrers). Public API clients use /oauth/authorize and /oauth/token with PKCE. NEX API tokens are opaque, hashed at rest, scope-bound and expire in 12 hours.

## License

Copyright © Veyro. All rights reserved. NEX API and this source code are proprietary. No person or organization may copy, use, modify, redistribute, sublicense or deploy this project without prior written permission from Veyro. This notice does not grant a license.
