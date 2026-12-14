# NEX Product Brief
NEX is the developer platform and unified data API for the Infinite Flight ecosystem, operated by VEYRO.
Audience: developers building community tools, organisation dashboards, event discovery and ATC scheduling integrations.
Promise: one dependable API for community data otherwise scattered across separate sources.
Principles: developer-first onboarding; honest data; scoped opaque tokens; OAuth PKCE; server-side authorization; RLS; distributed rate limiting; transparent usage limits.
Free: 5 requests/minute. Pro: USD $2.99/month and 30 requests/minute after verified payment activation. No default overage charges; requests above the cap receive HTTP 429.
Enterprise is contact-led; do not advertise unimplemented commitments.
Voice: confident, concise, technical and community-aware. Avoid exaggerated uptime, latency or integration claims.

## Implemented in this build
- Public marketing, pricing, mock sandbox, changelog, status shell, contact and legal pages.
- Quickstart, authentication, API reference, SDK examples and webhook guidance.
- Email/password signup and sign-in, GitHub/Google OAuth entry points, callback and password recovery.
- OAuth authorization-code flow with PKCE S256, scoped opaque tokens, hashed credentials and one-time secret reveal.
- Account-wide 5/30 requests-per-minute quota, Stripe subscription checkout/portal/webhook verification, API request analytics and token revocation.
- Admin event and ATC schedule editors with Discord publishing and signed interaction handling.

## Not yet production-integrated
- Public status uptime/latency/incident feed needs a monitoring provider and incident workflow.
- Developer webhook registration/delivery/retry manager is a future feature; current webhook integration is Stripe billing.
- Team invitations/roles, user MFA/session controls and full account settings need implementation.
- Official installable SDK packages and a live sandbox need publishing/endpoint integration; current sandbox examples are explicitly mock data.
- Legal copy and the DPA are drafts pending operator details and legal review.

## Production gates
Configure Supabase OAuth providers and redirect allowlists, Stripe product/price/webhook, Vercel environment secrets, CORS origins, Discord credentials and the official support/security contact. Enable Supabase leaked-password protection. Commit a package lockfile, run dependency/security checks and verify the production deployment in a browser before launch.
