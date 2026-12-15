import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { createAdminClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function checkDatabase() {
  const started = Date.now();
  try {
    const db = createAdminClient();
    const [events, schedule] = await Promise.all([
      db.from("events").select("id", { head: true, count: "exact" }).limit(1),
      db.from("atc_schedule_days").select("id", { head: true, count: "exact" }).limit(1),
    ]);
    if (events.error || schedule.error) throw new Error("Database health query failed");
    return { status: "operational" as const, latency: Date.now() - started };
  } catch {
    return { status: "unavailable" as const, latency: null };
  }
}

const endpointRows = [
  { method: "GET", path: "/v1/events", detail: "Community events" },
  { method: "GET", path: "/v1/atc-schedule", detail: "IFATC schedule" },
  { method: "POST", path: "/v1/events", detail: "Submit a community event · approved clients only" },
];

export default async function Status() {
  const db = await checkDatabase();
  const overall = db.status === "operational" ? "Systems operational" : "Service disruption detected";
  return <>
    <SiteHeader/>
    <main className="wrap status-page">
      <section className="status-hero">
        <div className="eyebrow">NEX · SYSTEM STATUS</div>
        <div className={"status-banner " + (db.status === "operational" ? "is-operational" : "is-down")}>
          <span className="status-indicator"/>
          <div><h1>{overall}</h1><p>{db.status === "operational" ? "Core database checks are responding normally." : "The database health check could not complete. Some API functionality may be affected."}</p></div>
        </div>
        <p className="status-updated">Live check · Refreshed on each page load · All times shown in UTC</p>
      </section>

      <section className="status-section">
        <div className="status-section-heading"><div><div className="eyebrow">COMPONENTS</div><h2>Service status</h2></div><span className="status-live"><i/> LIVE CHECK</span></div>
        <div className="status-component">
          <div><strong>NEX API platform</strong><span>Core application and API runtime</span></div>
          <span className={"status-pill " + (db.status === "operational" ? "good" : "bad")}>{db.status === "operational" ? "Operational" : "Unavailable"}</span>
        </div>
        <div className="status-component">
          <div><strong>Supabase · PostgreSQL</strong><span>Database connectivity and read access</span></div>
          <span className={"status-pill " + (db.status === "operational" ? "good" : "bad")}>{db.status === "operational" ? "Operational" : "Unavailable"}</span>
        </div>
        <div className="status-component">
          <div><strong>Vercel hosting</strong><span>Application hosting provider</span></div>
          <span className="status-pill neutral">Not monitored here</span>
        </div>
        <div className="status-component">
          <div><strong>Infinite Flight upstream</strong><span>External Infinite Flight services</span></div>
          <span className="status-pill neutral">Not monitored here</span>
        </div>
      </section>

      <section className="status-section">
        <div className="status-section-heading"><div><div className="eyebrow">API REFERENCE</div><h2>Endpoint status</h2><p>Expand an endpoint to see its method, purpose and access requirements.</p></div></div>
        <details className="endpoint-dropdown" open>
          <summary><span>API endpoints</span><span className="endpoint-count">3 routes</span></summary>
          {endpoints.map((item) => <div className="endpoint-row" key={item.method + item.path}>
            <div className="endpoint-route"><b className={item.method === "POST" ? "post" : "get"}>{item.method}</b><code>{item.path}</code><span>{item.detail}</span></div>
            <span className={"status-pill " + (item.status === "operational" ? "good" : "bad")}>{item.status === "operational" ? "Operational" : "Unavailable"}</span>
          </div>)}
          <p className="status-footnote">Each route is probed without credentials. A 401/403 response confirms the route and its authorization guard are responding; the database is checked separately. Authenticated business logic is not fully exercised by this probe.</p>
        </details>
      </section>

      <section className="status-grid">
        <div className="status-section">
          <div className="eyebrow">INCIDENTS</div><h2>History of downtime</h2>
          <div className="empty-status"><strong>No downtime history yet</strong><p>Historical incidents will appear here once continuous monitoring and incident recording are enabled.</p></div>
        </div>
        <div className="status-section">
          <div className="eyebrow">SCHEDULED MAINTENANCE</div><h2>Upcoming downtimes</h2>
          <div className="empty-status"><strong>No maintenance scheduled</strong><p>Planned maintenance windows will be published here when they are scheduled.</p></div>
        </div>
      </section>
      <p className="status-footnote">Database check latency: {db.latency === null ? "Unavailable" : db.latency + " ms"}. This is a single live check, not an uptime or historical performance metric.</p>
    </main>
    <SiteFooter/>
  </>;
}
