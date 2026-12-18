import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CopyValue } from "@/components/docs/copy-value";

const routes = [
  { method: "GET", path: "/v1/events", href: "/docs/events", text: "Read published community events." },
  { method: "GET", path: "/v1/atc-schedule", href: "/docs/atc-schedule", text: "Read IFATC daily schedule data." },
  { method: "POST", path: "/v1/events", href: "/docs/add-event", text: "Submit an event, available only to individually approved clients." },
];

export default function Docs() {
  return <>
    <SiteHeader/>
    <main className="wrap">
      <section className="page-hero"><div className="eyebrow">NEX · DOCUMENTATION</div><h1>Build with <em>Infinite Flight data.</em></h1><p>NEX is VEYRO&apos;s developer API for community event and IFATC schedule data. This documentation explains how to authenticate, understand response data, and call each supported endpoint.</p><div className="docs-base-url"><strong>Base URL</strong><CopyValue value="https://nex.veyro-group.com"/></div></section>
      <section className="content-section">
        <article className="surface"><div className="eyebrow">START HERE</div><h2>How this documentation is organized</h2><ol className="docs-steps"><li><strong>Authorization</strong><span>Register a client, obtain a token and send it as a Bearer token.</span></li><li><strong>Data types</strong><span>Understand field types, nullable values, status strings and error responses.</span></li><li><strong>Endpoint guides</strong><span>Review each method, scope, parameter, request body and response shape.</span></li></ol></article>
        <article className="surface"><div className="eyebrow">AVAILABLE ROUTES</div><h2>API reference</h2>{routes.map(r=><Link className="docs-route-link" href={r.href} key={r.method+r.path}><span className={"method-chip "+(r.method==="POST"?"post":"get")}>{r.method}</span><code>{r.path}</code><span>{r.text}</span><b>↗</b></Link>)}</article>
        <article className="surface"><h2>Important behaviour</h2><ul className="muted"><li>All API routes are versioned under <code>/v1</code>.</li><li>Protected routes require an unexpired, non-revoked NEX access token.</li><li>Scopes are checked per route. A token cannot use a route outside its granted scopes.</li><li>Rate limits are enforced per token in one-minute windows. Current limits are 5 requests/minute on Free and 30 requests/minute on Pro.</li><li>Responses are JSON. Dates and timestamps use ISO 8601 UTC unless a field is explicitly a calendar date.</li><li>Never put access tokens or client secrets in browser source, query strings or public repositories.</li></ul></article>
      </section>
    </main>
    <SiteFooter/>
  </>;
}
