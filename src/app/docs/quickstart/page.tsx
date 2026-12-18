import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CodeSnippet } from "@/components/docs/code-snippet";

export default function Quickstart() {
  return <><SiteHeader/><main className="nex-page">
    <section className="page-hero"><div className="nex-kicker">DOCS / QUICKSTART</div><h1>Your first request<br/><em>in five minutes.</em></h1><p>Create a developer account, register an application and exchange credentials for a scoped NEX token.</p></section>
    <section className="content-section">
      <article className="surface"><h2>1. Create your account</h2><p className="muted">Sign in to the developer portal and complete your Discord and Infinite Flight Community profile.</p><Link className="btn primary" href="/login">Open developer portal ↗</Link></article>
      <article className="surface"><h2>2. Register an application</h2><p className="muted">Choose confidential for server-side code or public for native/browser apps using Authorization Code + PKCE S256. Select only required scopes. The restricted events:write permission requires a separate administrator review.</p></article>
      <article className="surface"><h2>3. Authenticate</h2><p className="muted">Use the approved OAuth client flow. Access tokens are opaque, scope-bound and expire after 12 hours. Never expose confidential client secrets in browser code.</p></article>
      <article className="surface"><h2>4. Call the API</h2><CodeSnippet title="GET /v1/events · cURL" language="bash" highlightLines={[1,2]} focusedLineNumbers={[2]} code={'curl https://nex.veyro-group.com/v1/events \\\n  -H "Authorization: Bearer YOUR_NEX_TOKEN"'} /></article>
      <article className="surface"><h2>5. Respect your quota</h2><p className="muted">Free access includes 5 requests/minute. Pro is $2.99/month for 30 requests/minute. Handle HTTP 429 with backoff.</p></article>
    </section>
  </main><SiteFooter/></>;
}
