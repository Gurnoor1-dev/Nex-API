import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { createAdminClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const endpointRows = [
  { method: "GET" as const, path: "/v1/events", detail: "Community events" },
  { method: "GET" as const, path: "/v1/atc-schedule", detail: "IFATC schedule" },
  { method: "POST" as const, path: "/v1/events", detail: "Submit a community event · approved clients only" },
];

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

async function checkEndpoint(origin: string, method: "GET" | "POST", path: string) {
  try {
    const response = await fetch(origin + path, {
      method,
      headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: method === "POST" ? "{}" : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return response.status === 401 || response.status === 403 || response.status === 429
      ? "operational" as const
      : "unavailable" as const;
  } catch {
    return "unavailable" as const;
  }
}

async function getStatusRecords() {
  try {
    const db = createAdminClient();
    const now = new Date().toISOString();
    const [incidents, maintenance] = await Promise.all([
      db.from("status_incidents").select("id,title,description,impact,status,started_at,resolved_at").order("started_at", { ascending: false }).limit(12),
      db.from("status_maintenance").select("id,title,description,starts_at,ends_at,status").in("status", ["scheduled","in_progress"]).gt("ends_at", now).order("starts_at", { ascending: true }).limit(12),
    ]);
    if (incidents.error || maintenance.error) return { ready: false, incidents: [], maintenance: [] };
    return { ready: true, incidents: incidents.data || [], maintenance: maintenance.data || [] };
  } catch {
    return { ready: false, incidents: [], maintenance: [] };
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" }) + " UTC";
}

export default async function Status() {
  const db = await checkDatabase();
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || "https";
  const origin = host ? protocol + "://" + host : "https://nex.veyro-group.com";
  const [endpoints, records] = await Promise.all([
    Promise.all(endpointRows.map(async item => ({ ...item, status: await checkEndpoint(origin, item.method, item.path) }))),
    getStatusRecords(),
  ]);
  const allOperational = db.status === "operational" && endpoints.every(item => item.status === "operational");
  const overall = allOperational ? "Systems operational" : "Service disruption detected";
  return <>
    <SiteHeader/>
    <main className="wrap status-page">
      <section className="status-hero">
        <div className="eyebrow">NEX · SYSTEM STATUS</div>
        <div className={"status-banner " + (allOperational ? "is-operational" : "is-down")}>
          <span className="status-indicator"/>
          <div><h1>{overall}</h1><p>{allOperational ? "The live API route probes and core database checks are responding." : "One or more live checks could not complete. Some API functionality may be affected."}</p></div>
        </div>
        <p className="status-updated">Live checks · Refreshed on each page load · All times shown in UTC</p>
      </section>
      <section className="status-section">
        <div className="status-section-heading"><div><div className="eyebrow">COMPONENTS</div><h2>Service status</h2></div><span className="status-live"><i/> LIVE CHECK</span></div>
        <div className="status-component"><div><strong>NEX API platform</strong><span>API route probes and core database dependency</span></div><span className={"status-pill "+(allOperational?"good":"bad")}>{allOperational?"Operational":"Degraded"}</span></div>
        <div className="status-component"><div><strong>Supabase · PostgreSQL</strong><span>Read access to events and ATC schedule tables</span></div><span className={"status-pill "+(db.status==="operational"?"good":"bad")}>{db.status==="operational"?"Operational":"Unavailable"}</span></div>
        <div className="status-component"><div><strong>Vercel hosting</strong><span>Hosting provider infrastructure</span></div><span className="status-pill neutral">Not monitored here</span></div>
        <div className="status-component"><div><strong>Infinite Flight upstream</strong><span>External Infinite Flight services</span></div><span className="status-pill neutral">Not monitored here</span></div>
      </section>
      <section className="status-section">
        <div className="status-section-heading"><div><div className="eyebrow">API REFERENCE</div><h2>Endpoint status</h2><p>Live unauthenticated route checks. Expand or collapse this list to inspect each route.</p></div></div>
        <details className="endpoint-dropdown" open>
          <summary><span>API endpoints</span><span className="endpoint-count">3 routes</span></summary>
          {endpoints.map(item=><div className="endpoint-row" key={item.method+item.path}>
            <div className="endpoint-route"><b className={item.method==="POST"?"post":"get"}>{item.method}</b><code>{item.path}</code><span>{item.detail}</span></div>
            <span className={"status-pill "+(item.status==="operational"?"good":"bad")}>{item.status==="operational"?"Operational":"Unavailable"}</span>
          </div>)}
          <p className="status-footnote">A 401, 403 or 429 response confirms the route and its authorization guard are responding. This probe does not exercise authenticated business logic or prove that every request will succeed.</p>
        </details>
      </section>
      <section className="status-grid">
        <div className="status-section"><div className="eyebrow">INCIDENTS</div><h2>History of downtime</h2>
          {!records.ready ? <div className="empty-status"><strong>Incident records not connected</strong><p>Apply the NEX status records migration to enable incident history.</p></div> : records.incidents.length===0 ? <div className="empty-status"><strong>No downtime incidents recorded</strong><p>Verified incidents will appear here after they are recorded by the NEX team.</p></div> : records.incidents.map((item:any)=><article className="status-record" key={item.id}><div className="status-record-top"><strong>{item.title}</strong><span className={"status-pill "+(item.status==="resolved"?"good":"bad")}>{item.status}</span></div><p>{item.description}</p><small>{item.impact.toUpperCase()} · Started {formatDate(item.started_at)}{item.resolved_at?" · Resolved "+formatDate(item.resolved_at):""}</small></article>)}
        </div>
        <div className="status-section"><div className="eyebrow">SCHEDULED MAINTENANCE</div><h2>Upcoming downtimes</h2>
          {!records.ready ? <div className="empty-status"><strong>Maintenance records not connected</strong><p>Apply the NEX status records migration to publish maintenance windows.</p></div> : records.maintenance.length===0 ? <div className="empty-status"><strong>No maintenance scheduled</strong><p>Planned maintenance windows will appear here when they are formally scheduled.</p></div> : records.maintenance.map((item:any)=><article className="status-record" key={item.id}><div className="status-record-top"><strong>{item.title}</strong><span className="status-pill neutral">{item.status.replace("_"," ")}</span></div><p>{item.description}</p><small>{formatDate(item.starts_at)} – {formatDate(item.ends_at)}</small></article>)}
        </div>
      </section>
      <p className="status-footnote">Database check latency: {db.latency===null?"Unavailable":db.latency+" ms"}. This is a single live sample, not a historical uptime or latency metric. Incident and maintenance records are administrator-managed.</p>
    </main>
    <SiteFooter/>
  </>;
}
