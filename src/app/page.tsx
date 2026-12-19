import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AccessLink } from "@/components/access-link";

const rows = [
  { title: "Community events", body: "A date aware feed for community events, briefings and group flights, ready to drop into your calendar or Discord tool.", href: "/docs/events", cta: "Read the Events docs" },
  { title: "IFATC schedules", body: "Structured featured airport schedules for flight planning and controller discovery, from the same base URL.", href: "/docs/atc-schedule", cta: "Read the ATC docs" },
  { title: "Scoped access", body: "Server apps use a Client ID and Secret for 12 hour tokens. Public apps use Authorization Code with PKCE. Every token is scoped to the data it needs.", href: "/docs/authorization", cta: "Read the Authorization docs" },
];

const steps = [
  { title: "Sign in with Infinite Flight", body: "Use your Infinite Flight account to open the developer portal." },
  { title: "Create your API client", body: "Copy your credentials. A secret is shown once, so store it safely." },
  { title: "Call the API", body: "Request a token, then fetch events or ATC schedules." },
];

const faqs = [
  { q: "Is the free tier really free for life?", a: "Yes. Free is 5 requests per minute with no expiry date." },
  { q: "What happens if I go over my limit?", a: "Requests above your limit receive HTTP 429. There are no default overage charges." },
  { q: "What data can I get?", a: "Infinite Flight community events and IFATC featured airport schedules." },
  { q: "How do I authenticate?", a: "Sign in with Infinite Flight to reach the developer portal. Server apps exchange a Client ID and Secret for a 12 hour token. Public apps use Authorization Code with PKCE." },
  { q: "Who is Nex for?", a: "Individual developers building community tools, dashboards, event discovery and ATC scheduling integrations." },
  { q: "Who runs Nex?", a: "Nex is operated by Veyro. It is an independent community platform and is not endorsed by Infinite Flight." },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="hx-main">
        <section className="hx-sec hx-hero">
          <div className="hx-ghost" data-parallax="0.12" style={{ right: -96, top: 40 }} aria-hidden="true"><img src="/images/nex-full.png" alt="" /></div>
          <div className="hx hx-grid">
            <div>
              <h1 className="heading-1 hx-grad">
                <span className="hl" style={{ ["--l" as string]: 0 }}><span>One API for</span></span>
                <span className="hl" style={{ ["--l" as string]: 1 }}><span>Infinite Flight</span></span>
                <span className="hl" style={{ ["--l" as string]: 2 }}><span>community data</span></span>
              </h1>
              <p className="hx-lead body-3">Events and ATC schedules in one place, for developers building community tools. Start on a free tier that never expires.</p>
              <div className="hx-cta">
                <AccessLink className="btn primary button-md">Get your free API key</AccessLink>
                <p className="caption-2 m">Free for life at 5 requests per minute.</p>
              </div>
            </div>
            <div className="surface hx-card">
              <p className="caption-4 m">Example request</p>
              <pre className="fmono"><code>
                <span className="ln" style={{ ["--n" as string]: 0 }}>GET /v1/events</span>
                <span className="ln" style={{ ["--n" as string]: 1 }}>Host: nex.veyro-group.com</span>
                <span className="ln" style={{ ["--n" as string]: 2 }}>Authorization: Bearer YOUR_NEX_TOKEN</span>
              </code></pre>
              <div className="hx-lim body-5">
                <div><span className="m">Free</span><span className="fmono">5 per minute</span></div>
                <div><span className="m">Pro</span><span className="fmono">30 per minute</span></div>
                <div><span className="m">Over the limit</span><span className="fmono">HTTP 429</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="hx-sec hx-tag">
          <div className="hx"><h2 className="heading-2" data-tagline>Stop stitching sources together. Build the tool your community actually needs.</h2></div>
        </section>

        <section className="hx-sec">
          <div className="hx">
            <h2 className="heading-2 rv" style={{ maxWidth: 680 }} data-reveal>Fewer sources to wire up, fewer surprises</h2>
            <div className="hx-rows">
              {rows.map((r) => (
                <Link key={r.title} href={r.href} className="surface hx-row" data-reveal>
                  <h3 className="title-2">{r.title}</h3>
                  <div><p className="body-3 m">{r.body}</p><span className="go body-5">{r.cta}</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="hx-sec">
          <div className="hx">
            <h2 className="heading-2" style={{ maxWidth: 680 }} data-reveal>From sign in to first request</h2>
            <ol className="hx-steps">
              {steps.map((s) => (
                <li key={s.title} className="surface" data-reveal><h3 className="title-2">{s.title}</h3><p className="body-3 m" style={{ marginTop: 8 }}>{s.body}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="hx-sec">
          <div className="hx">
            <h2 className="heading-2" style={{ maxWidth: 680 }} data-reveal>Start free, pay only for more speed</h2>
            <div className="surface hx-final" style={{ marginTop: 48 }} data-reveal>
              <p className="body-3" style={{ maxWidth: 680 }}>Free gives you 5 requests per minute for life. Pro raises that to 30 requests per minute. Neither plan has default overage charges.</p>
              <Link className="btn primary button-md" href="/pricing">See pricing</Link>
            </div>
          </div>
        </section>

        <section className="hx-sec">
          <div className="hx">
            <h2 className="heading-2" style={{ maxWidth: 680 }} data-reveal>Questions developers ask</h2>
            <div className="hx-faq">
              {faqs.map((f) => (
                <details key={f.q} className="surface" data-reveal><summary className="title-2">{f.q}<i /></summary><p className="body-3">{f.a}</p></details>
              ))}
            </div>
          </div>
        </section>

        <section className="hx-sec">
          <div className="hx">
            <div className="surface hx-final" data-reveal>
              <h2 className="heading-2" style={{ maxWidth: 680 }}>Start with 5 free requests per minute</h2>
              <p className="body-3 m" style={{ maxWidth: 680 }}>Sign in with Infinite Flight, create a client and make your first call.</p>
              <AccessLink className="btn primary button-md">Get your free API key</AccessLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
