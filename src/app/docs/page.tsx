import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CopyValue } from "@/components/docs/copy-value";
import { ArrowUpRight, BookOpen, CalendarDays, Code2, KeyRound, RadioTower, ShieldCheck } from "lucide-react";

const guides = [
  { href: "/docs/quickstart", number: "01", title: "Quickstart", description: "Create a client, authenticate and make your first request.", icon: BookOpen, tag: "START HERE" },
  { href: "/docs/authentication", number: "02", title: "Authentication", description: "Understand client flows and the token lifecycle.", icon: KeyRound, tag: "IDENTITY" },
  { href: "/docs/authorization", number: "03", title: "Authorization", description: "Scopes, permissions, PKCE and browser origins.", icon: ShieldCheck, tag: "SECURITY" },
  { href: "/docs/data-types", number: "04", title: "Data types", description: "Response fields, nullable values and error formats.", icon: Code2, tag: "REFERENCE" },
  { href: "/docs/events", number: "05", title: "Events API", description: "Query published community events and calendar ranges.", icon: CalendarDays, tag: "GET /V1/EVENTS" },
  { href: "/docs/atc-schedule", number: "06", title: "ATC schedule", description: "Retrieve featured-airport and daily controller schedules.", icon: RadioTower, tag: "GET /V1/ATC-SCHEDULE" },
];

const routes = [
  { method: "GET", path: "/v1/events", href: "/docs/events", description: "Published community events" },
  { method: "GET", path: "/v1/atc-schedule", href: "/docs/atc-schedule", description: "Daily IFATC schedule data" },
  { method: "POST", path: "/v1/events", href: "/docs/add-event", description: "Submit an event · approval required" },
];

export default function Docs() {
  return <>
    <SiteHeader />
    <main className="nex-page docs-home">
      <section className="docs-hero">
        <div className="docs-hero-copy">
          <span className="docs-overline">NEX API / DOCUMENTATION</span>
          <h1>Everything you need<br />to <em>build with NEX.</em></h1>
          <p>Guides and API references for bringing Infinite Flight community data into your applications.</p>
        </div>
        <div className="docs-origin">
          <span>API BASE URL</span>
          <div><code>https://nex.veyro-group.com</code><CopyValue value="https://nex.veyro-group.com" /></div>
          <small>Version 1 · JSON over HTTPS</small>
        </div>
      </section>

      <section className="docs-start">
        <div className="docs-section-title"><div><span>GUIDES & REFERENCES</span><h2>Find what you need.</h2></div><p>Follow the path from your first token to a production integration.</p></div>
        <div className="docs-guide-grid">
          {guides.map((guide) => {
            const Icon = guide.icon;
            return <Link href={guide.href} className="docs-guide" key={guide.href}>
              <div className="docs-guide-top"><span>{guide.number}</span><Icon size={19} strokeWidth={1.7} /></div>
              <div><small>{guide.tag}</small><h3>{guide.title}</h3><p>{guide.description}</p></div>
              <ArrowUpRight className="docs-guide-arrow" size={18} />
            </Link>;
          })}
        </div>
      </section>

      <section className="docs-api-section">
        <div className="docs-section-title"><div><span>API REFERENCE</span><h2>Available endpoints.</h2></div><p>Each route is versioned, scoped and returns predictable JSON.</p></div>
        <div className="docs-endpoint-list">
          {routes.map((route) => <Link href={route.href} className="docs-endpoint" key={route.method + route.path}>
            <span className={"method-chip " + route.method.toLowerCase()}>{route.method}</span>
            <code>{route.path}</code><span>{route.description}</span><ArrowUpRight size={17} />
          </Link>)}
        </div>
      </section>

      <section className="docs-note">
        <div><ShieldCheck size={20} /><h2>Built around safe access.</h2></div>
        <p>Protected routes require a valid, unexpired token with the required scope. Free access includes 5 requests per minute; Pro includes 30. Never expose client secrets or access tokens in public browser code.</p>
        <Link href="/docs/authorization">Review authentication and scopes <ArrowUpRight size={15} /></Link>
      </section>
    </main>
    <SiteFooter />
  </>;
}
