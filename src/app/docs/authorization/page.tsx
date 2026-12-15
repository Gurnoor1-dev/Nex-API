import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function AuthorizationDocs() {
  return <>
    <SiteHeader/><main className="wrap">
      <section className="page-hero"><div className="eyebrow">DOCS / AUTHORIZATION</div><h1>Access by <em>permission.</em></h1><p>NEX uses OAuth 2.0-style client credentials for confidential server applications and Authorization Code with PKCE (S256) for public applications. Each access token carries only the scopes granted to its client.</p></section>
      <section className="content-section">
        <article className="surface"><h2>1. Register your client</h2><p className="muted">Sign in to the developer portal, complete your Discord and Infinite Flight Community profile, then create an application. Choose <strong>Confidential</strong> only when your application has a trusted backend. Choose <strong>Public PKCE</strong> for browser, desktop or mobile applications; public clients never receive a client secret.</p></article>
        <article className="surface"><h2>Website origin · browser CORS</h2><p className="muted">The Website URL you enter during registration is saved as the application origin (scheme, hostname and port; any path is removed). Once the application is approved, that origin is automatically allowed for browser requests to NEX API routes. No per-client Vercel environment-variable change is needed. If you change domains, update the registered Website URL through the application-management process or contact NEX support. CORS is a browser policy, not authentication: API tokens and scopes are still required, and non-browser clients are not controlled by CORS.</p><pre className="code-block">{`https://your-site.example
https://www.your-site.example`}</pre><p className="muted">Each distinct origin must be registered separately. Subdomains are not automatically included.</p></article>
        <article className="surface"><h2>2. Select scopes</h2><ul className="muted"><li><code>events</code> — read community events.</li><li><code>atc-schedule</code> — read IFATC schedule data.</li><li><code>events:write</code> — submit events using POST /v1/events. This is a restricted scope and requires a separate admin approval for the exact endpoint. Your application must provide a reason and describe your position in the Infinite Flight Community.</li></ul></article>
        <article className="surface"><h2>3. Confidential client token</h2><p className="muted">Keep the client secret in a server-side environment variable. Send it only to the token endpoint over HTTPS.</p><pre className="code-block">{`POST /oauth/token
Content-Type: application/json

{
  "grant_type": "client_credentials",
  "client_id": "YOUR_CLIENT_ID",
  "client_secret": "YOUR_CLIENT_SECRET",
  "scope": "events atc-schedule"
}`}</pre><p className="muted">Request only scopes assigned to the approved client. The token endpoint returns an access token, token type, expiry and granted scope.</p></article>
        <article className="surface"><h2>4. Public client · Authorization Code + PKCE</h2><p className="muted">Generate a cryptographically random code verifier, derive its SHA-256 base64url challenge, and use method S256. Include a random state value and an exact registered redirect URI. Validate state on return before exchanging the one-time authorization code.</p><pre className="code-block">{`GET /oauth/authorize
  ?response_type=code
  &client_id=YOUR_CLIENT_ID
  &redirect_uri=https%3A%2F%2Fexample.com%2Fcallback
  &scope=events
  &state=RANDOM_STATE
  &code_challenge=BASE64URL_SHA256_CHALLENGE
  &code_challenge_method=S256

POST /oauth/token
{
  "grant_type": "authorization_code",
  "client_id": "YOUR_CLIENT_ID",
  "code": "RETURNED_CODE",
  "redirect_uri": "https://example.com/callback",
  "code_verifier": "ORIGINAL_RANDOM_VERIFIER"
}`}</pre></article>
        <article className="surface"><h2>5. Call a protected endpoint</h2><pre className="code-block">{`GET /v1/events
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json`}</pre><p className="muted">Access tokens expire after 12 hours. Store them securely, never log them, and request a new token through your client&apos;s supported grant flow when needed. A revoked client, expired token or missing scope is rejected.</p></article>
        <article className="surface"><h2>HTTP errors</h2><ul className="muted"><li><code>400</code> — invalid authorization parameters or request data.</li><li><code>401</code> — token missing, invalid, expired or revoked.</li><li><code>403</code> — token lacks the required scope or the client lacks endpoint approval.</li><li><code>429</code> — per-token rate limit exceeded; respect <code>Retry-After</code>.</li><li><code>500</code>/<code>503</code> — temporary server or dependency failure.</li></ul></article>
      </section>
    </main><SiteFooter/>
  </>;
}
