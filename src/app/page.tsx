import Link from "next/link";
import type { CSSProperties } from "react";
import { AccessLink } from "@/components/access-link";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingShell } from "@/components/landing/landing-shell";
import { TypingTerminal } from "@/components/landing/typing-terminal";
import { ArrowDown, ArrowRight, ArrowUpRight, Book, Calendar, Flask, Key, Radar, Shield } from "@/components/landing/icons";
import "./landing.css";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Splits a phrase into masked words so the headline can rise in word by word. */
function Words({ text, from = 0, className }: { text: string; from?: number; className?: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="nx-wm"><span className={className ? `nx-w ${className}` : "nx-w"} style={v({ "--i": from + i })}>{word}</span></span>{" "}
        </span>
      ))}
    </>
  );
}

const MARQUEE = [
  "GET /v1/events",
  "GET /v1/atc-schedule",
  "OAuth 2.0 + PKCE (S256)",
  "Scoped opaque tokens",
  "12-hour access tokens",
  "Predictable JSON",
  "HTTP 429 above your cap",
  "Built for Infinite Flight",
];

const EVENT_DAYS = new Set([2, 5, 9, 12, 16, 19, 23]);

const TERMINAL_LINES = [
  { kind: "cmd", text: "curl https://nex.veyro-group.com/v1/events \\" },
  { kind: "cont", text: "-H \"Authorization: Bearer YOUR_NEX_TOKEN\"" },
  { kind: "note", text: "// HTTP 200 · application/json" },
  { kind: "out", text: "{" },
  { kind: "out", text: "  \"StartDate\": \"2026-12-18T00:00:00Z\"," },
  { kind: "out", text: "  \"NumberOfEvents\": 3," },
  { kind: "out", text: "  \"Events\": [" },
  { kind: "out", text: "    { \"event_name\": \"Community Fly-in\", ... }" },
  { kind: "out", text: "  ]" },
  { kind: "out", text: "}" },
] as const;

export default function Home() {
  return (
    <LandingShell>
      <noscript>
        <style>{`.nx-landing .nx-loader,.nx-landing .nx-frame{display:none!important}.nx-landing{height:auto!important;overflow:visible!important}.nx-landing .nx-world{clip-path:none!important}.nx-landing .nx-hero-in,.nx-landing .nx-w{opacity:1!important;transform:none!important;filter:none!important}.nx-landing .nx-marquee-track{animation:none!important}`}</style>
      </noscript>

      {/* Fixed full-page background: the supplied image, with parallax + a veil that deepens on scroll. */}
      <div className="nx-bg" aria-hidden="true">
        <div className="nx-bg-drift">
          <img
            className="nx-bg-img"
            src="/images/landing-bg.jpg"
            srcSet="/images/landing-bg-1200.jpg 1200w, /images/landing-bg.jpg 2400w"
            sizes="100vw"
            width={2400}
            height={1602}
            alt=""
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <i className="nx-orb nx-orb--a" />
        <i className="nx-orb nx-orb--b" />
        <i className="nx-orb nx-orb--c" />
        <div className="nx-veil" />
        <div className="nx-grain" />
      </div>

      <LandingHeader />

      <main className="nx-main">
        {/* ───────── Hero ───────── */}
        <section className="nx-hero" aria-labelledby="nx-hero-title">
          <div className="nx-hud nx-hero-in" style={v({ "--d": "0.9s" })} aria-hidden="true">
            <span className="nx-hud-dot" />
            <span className="nx-hud-line" />
            <p>ONE API · TWO RESOURCES<br />EVENTS + ATC SCHEDULE</p>
          </div>

          <div className="nx-hero-copy">
            <p className="nx-eyebrow nx-hero-in" style={v({ "--d": "0.1s" })}>Developer platform · NEX API v1</p>
            <h1 id="nx-hero-title" className="nx-title">
              <Words text="The data layer for" />
              <Words text="Infinite Flight." from={4} className="nx-grad" />
            </h1>
            <p className="nx-lead nx-hero-in" style={v({ "--d": "0.55s" })}>
              Build better tools for the flight simulation community. NEX brings events and ATC schedules into one consistent, developer-first API.
            </p>
            <div className="nx-actions nx-hero-in" style={v({ "--d": "0.7s" })}>
              <span className="nx-magnet" data-magnetic><AccessLink className="nx-btn nx-btn--primary nx-btn--lg">Get API access <ArrowUpRight size={17} /></AccessLink></span>
              <span className="nx-magnet" data-magnetic><Link href="/docs" className="nx-btn nx-btn--ghost nx-btn--lg">Read the docs <ArrowRight size={17} /></Link></span>
            </div>
          </div>

          <nav className="nx-dock nx-hero-in" style={v({ "--d": "0.95s" })} aria-label="Quick links">
            <Link href="/docs" className="nx-dock-card">
              <span className="nx-dock-thumb nx-dock-thumb--a" aria-hidden="true"><Book size={22} /></span>
              <span className="nx-dock-label">Documentation <ArrowRight size={14} /></span>
            </Link>
            <Link href="/sandbox" className="nx-dock-card">
              <span className="nx-dock-thumb nx-dock-thumb--b" aria-hidden="true"><Flask size={22} /></span>
              <span className="nx-dock-label">API Sandbox <ArrowRight size={14} /></span>
            </Link>
          </nav>

          <a href="#platform" className="nx-cue nx-hero-in" style={v({ "--d": "1.2s" })} aria-label="Scroll to the platform section">
            <span>Scroll</span><ArrowDown size={16} />
          </a>
        </section>

        {/* ───────── Marquee ───────── */}
        <div className="nx-marquee" role="region" aria-label="Platform facts">
          <div className="nx-marquee-track">
            {[0, 1].map((copy) => (
              <ul key={copy} className="nx-marquee-set" aria-hidden={copy === 1 ? true : undefined}>
                {MARQUEE.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ))}
          </div>
        </div>

        {/* ───────── Platform ───────── */}
        <section id="platform" className="nx-section">
          <div className="nx-wrap">
            <div className="nx-head" data-reveal>
              <div>
                <p className="nx-eyebrow">The platform</p>
                <h2 className="nx-h2">One connection.<br /><span className="nx-grad">More possibilities.</span></h2>
              </div>
              <p className="nx-sub">Less time collecting scattered information. More time building the experiences pilots and controllers actually use.</p>
            </div>

            <div className="nx-bento">
              <article className="nx-card nx-card--events" data-reveal data-spotlight data-tilt>
                <div className="nx-card-copy">
                  <span className="nx-chip"><Calendar size={15} /> 01 / 03</span>
                  <h3>Community events</h3>
                  <p>A reliable, date-aware feed for community events, briefings and group flights.</p>
                  <div className="nx-card-foot"><code>GET /events</code><Link href="/docs/events" className="nx-link">Explore events <ArrowUpRight size={15} /></Link></div>
                </div>
                <div className="nx-cal" aria-hidden="true">
                  {Array.from({ length: 28 }, (_, i) => (
                    <span key={i} className={EVENT_DAYS.has(i) ? "on" : undefined} style={v({ "--i": i })}>{i + 1}</span>
                  ))}
                  <small>Illustration</small>
                </div>
              </article>

              <article className="nx-card nx-card--atc" data-reveal data-spotlight data-tilt style={v({ "--rd": "0.1s" })}>
                <div className="nx-radar" aria-hidden="true">
                  <i className="r r1" /><i className="r r2" /><i className="r r3" /><i className="axis axis-x" /><i className="axis axis-y" /><i className="sweep" />
                  <b style={v({ left: "66%", top: "27%", "--bd": "0.9s" })} /><b style={v({ left: "30%", top: "38%", "--bd": "2.1s" })} /><b style={v({ left: "58%", top: "70%", "--bd": "3.2s" })} />
                </div>
                <div className="nx-card-copy">
                  <span className="nx-chip"><Radar size={15} /> 02 / 03</span>
                  <h3>IFATC schedules</h3>
                  <p>Structured daily featured-airport data for flight planning and controller discovery.</p>
                  <div className="nx-card-foot"><code>GET /atc-schedule</code><Link href="/docs/atc-schedule" className="nx-link">Explore schedules <ArrowUpRight size={15} /></Link></div>
                </div>
              </article>

              <article className="nx-card nx-card--access" data-reveal data-spotlight style={v({ "--rd": "0.15s" })}>
                <div className="nx-card-copy">
                  <span className="nx-chip"><Shield size={15} /> 03 / 03</span>
                  <h3>Scoped access</h3>
                  <p>OAuth 2.0 clients, short-lived credentials and permissions designed around your app.</p>
                  <div className="nx-card-foot"><code>OAUTH 2.0 + PKCE</code><Link href="/docs/authorization" className="nx-link">How access works <ArrowUpRight size={15} /></Link></div>
                </div>
                <ol className="nx-flow" aria-label="Access flow">
                  <li style={v({ "--i": 0 })}><Key size={16} /><b>Your app</b><small>Registers a client</small></li>
                  <li style={v({ "--i": 1 })}><Shield size={16} /><b>Authorize</b><small>Code + PKCE S256</small></li>
                  <li style={v({ "--i": 2 })}><Key size={16} /><b>NEX token</b><small>Opaque · 12 hours</small></li>
                  <li style={v({ "--i": 3 })}><Calendar size={16} /><b>/v1/events</b><small>Scoped request</small></li>
                </ol>
              </article>
            </div>
          </div>
        </section>

        {/* ───────── Developers ───────── */}
        <section id="developers" className="nx-section nx-section--tight">
          <div className="nx-wrap nx-dev">
            <div data-reveal>
              <p className="nx-eyebrow">A developer-first API</p>
              <h2 className="nx-h2">From first request<br />to <span className="nx-grad">production.</span></h2>
              <p className="nx-sub nx-sub--left">Clear authentication, predictable responses and practical documentation. Start free and scale when your integration needs more headroom.</p>
              <ol className="nx-steps">
                <li><span>01</span><div><b>Sign in with Infinite Flight</b><small>One account for the developer portal.</small></div></li>
                <li><span>02</span><div><b>Create an API client</b><small>Confidential or public (PKCE).</small></div></li>
                <li><span>03</span><div><b>Request a 12-hour token</b><small>Scoped to events, atc-schedule or both.</small></div></li>
                <li><span>04</span><div><b>Call the API</b><small>Predictable JSON, one base URL.</small></div></li>
              </ol>
              <span className="nx-magnet" data-magnetic><Link href="/docs/quickstart" className="nx-btn nx-btn--primary nx-btn--lg">Make your first request <ArrowUpRight size={17} /></Link></span>
            </div>
            <div data-reveal style={v({ "--rd": "0.12s" })}>
              <TypingTerminal lines={[...TERMINAL_LINES]} title="terminal — quickstart" footer="Example request and response" />
            </div>
          </div>
        </section>

        {/* ───────── Limits ───────── */}
        <section className="nx-section nx-section--tight" aria-labelledby="nx-limits-title">
          <div className="nx-wrap">
            <div className="nx-head" data-reveal>
              <div>
                <p className="nx-eyebrow">Transparent limits</p>
                <h2 className="nx-h2" id="nx-limits-title">No surprises<br /><span className="nx-grad">on the invoice.</span></h2>
              </div>
              <p className="nx-sub">Requests above your cap receive HTTP 429. There are no default overage charges.</p>
            </div>
            <dl className="nx-stats">
              <div className="nx-stat" data-reveal style={v({ "--rd": "0s" })}><dt>Free</dt><dd><span className="nx-num"><span data-count="5">5</span></span><small>requests / minute</small></dd></div>
              <div className="nx-stat" data-reveal style={v({ "--rd": "0.08s" })}><dt>Pro</dt><dd><span className="nx-num"><span data-count="30">30</span></span><small>requests / minute</small></dd></div>
              <div className="nx-stat" data-reveal style={v({ "--rd": "0.16s" })}><dt>Token lifetime</dt><dd><span className="nx-num"><span data-count="12">12</span></span><small>hours</small></dd></div>
              <div className="nx-stat" data-reveal style={v({ "--rd": "0.24s" })}><dt>Pro plan</dt><dd><span className="nx-num"><sup>$</sup><span data-count="2.99" data-decimals="2">2.99</span></span><small>USD / month</small></dd></div>
            </dl>
            <p className="nx-fineprint" data-reveal>Quotas apply account-wide. See <Link href="/pricing">pricing</Link> for plan details.</p>
          </div>
        </section>

        {/* ───────── Final CTA ───────── */}
        <section className="nx-final">
          <div className="nx-final-ring" aria-hidden="true" />
          <div className="nx-wrap nx-final-inner" data-reveal>
            <p className="nx-eyebrow">Your next build starts here</p>
            <h2 className="nx-h2 nx-h2--xl">Make the community<br /><span className="nx-grad">more connected.</span></h2>
            <p className="nx-sub nx-sub--center">Start building with the data your aviation community already creates.</p>
            <div className="nx-actions nx-actions--center">
              <span className="nx-magnet" data-magnetic><AccessLink className="nx-btn nx-btn--primary nx-btn--lg">Get API access <ArrowUpRight size={17} /></AccessLink></span>
              <span className="nx-magnet" data-magnetic><Link href="/docs" className="nx-btn nx-btn--ghost nx-btn--lg">Explore documentation <ArrowRight size={17} /></Link></span>
            </div>
          </div>
        </section>
      </main>

      <footer className="nx-footer">
        <div className="nx-wrap nx-footer-grid">
          <div className="nx-footer-brand">
            <Link href="/" className="nx-badge" aria-label="NEX API home">
              <span className="nx-badge-mark"><img src="/images/nex-square.png" alt="" width={26} height={24} /></span>
              <span className="nx-badge-text">NEX<em>API</em></span>
            </Link>
            <p>Community data, made useful.</p>
          </div>
          <nav aria-label="Footer">
            <Link href="/docs">Documentation</Link><Link href="/sandbox">Sandbox</Link><Link href="/pricing">Pricing</Link><Link href="/status">Status</Link>
            <Link href="/legal/terms">Terms</Link><Link href="/legal/privacy">Privacy</Link><Link href="/legal/acceptable-use">Acceptable use</Link><Link href="/legal/dpa">DPA</Link>
          </nav>
          <p className="nx-footer-credit">A product by <a href="https://veyro-group.com" target="_blank" rel="noreferrer">VEYRO</a></p>
          <small>© {new Date().getFullYear()} NEX. Independent community platform. · API nex.veyro-group.com/v1</small>
        </div>
      </footer>
    </LandingShell>
  );
}
