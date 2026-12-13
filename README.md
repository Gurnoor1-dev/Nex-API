# NEX API

Proprietary Veyro API platform for Infinite Flight community events and IFATC featured-airport schedules.

- API base URL: https://nex.veyro-group.com/v1
- Next.js App Router + TypeScript + Supabase Auth/Postgres
- Confidential clients use Client ID + Secret and 12-hour NEX tokens.
- Public clients use Authorization Code + PKCE (S256), without a client secret.
- Scopes: events, atc-schedule.
- Developer portal and admin-managed calendar/schedule data.

## Setup
Copy .env.example to .env.local. Requires Node.js 22+. Generate NEX_TOKEN_PEPPER and NEX_ENCRYPTION_KEY with openssl rand -base64 32. The encryption key must decode to 32 bytes. Never expose Supabase secret keys, Discord bot tokens, token peppers or encryption keys to the browser.

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## First administrator
Create the owner account in Supabase Auth, then manually promote the verified UUID in the SQL editor:
```sql
UPDATE public.profiles SET is_admin = true WHERE id = 'AUTH-USER-UUID';
```
Never assign admin from user-editable metadata.

## API authentication
POST /v1/login accepts confidential client credentials in JSON body (not GET query parameters, which leak into logs/history/referrers). Public apps use /oauth/authorize and /oauth/token with PKCE. Tokens are opaque, hashed at rest, scope-bound and expire in 12 hours.

## License
Copyright © Veyro. All rights reserved. NEX API and this source code are proprietary. No person or organization may copy, use, modify, redistribute, sublicense or deploy this project without prior written permission from Veyro. This notice does not grant a license.
