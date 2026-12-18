import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CodeSnippet } from "@/components/docs/code-snippet";

const request = 'curl "https://nex.veyro-group.com/v1/events?Timeline=2026-12-01/2026-12-31" \\\n  -H "Authorization: Bearer $NEX_TOKEN"';
const response = `{
  "StartDate": "2026-12-01T00:00:00.000Z",
  "EndDate": "2026-12-31T23:59:59.999Z",
  "NumberOfEvents": 1,
  "Events": [{
    "EventID": "00000000-0000-4000-8000-000000000000",
    "EventName": "Community Fly-in",
    "EventDescription": "A community flight.",
    "EventIfcLink": "https://community.infiniteflight.com/",
    "EventImageLink": null,
    "EventStartTime": "2026-12-15T17:00:00.000Z",
    "EventEndTime": "2026-12-15T19:00:00.000Z"
  }]
}`;

export default function EventsDocs() {
  return <><SiteHeader/><main className="nex-page">
    <section className="page-hero"><div className="nex-kicker">DOCS / ENDPOINTS / EVENTS</div><h1>Read community <em>events.</em></h1><p>Retrieve published Infinite Flight community events using a scoped access token.</p></section>
    <section className="content-section">
      <article className="surface"><div className="endpoint-doc-heading"><span className="method-chip get">GET</span><code>/v1/events</code></div><p className="muted">Required scope: <code>events</code>. Authentication: Bearer token. Returns events whose time range overlaps the requested window.</p><h3>Query parameters</h3><table className="data-table"><thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Behaviour</th></tr></thead><tbody><tr><td>Date</td><td>YYYY-MM-DD</td><td>No</td><td>Returns events overlapping that UTC calendar day.</td></tr><tr><td>Timeline</td><td>YYYY-MM-DD/YYYY-MM-DD</td><td>No</td><td>Returns events overlapping an inclusive date range of up to 31 days. Ideal for calendar views.</td></tr><tr><td>eventID</td><td>UUID</td><td>No</td><td>Returns the matching event, if it exists.</td></tr></tbody></table><p className="muted">Use only one query parameter. If none is supplied, the API returns events overlapping the current time through one calendar month later.</p></article>
      <article className="surface"><h2>Calendar request</h2><CodeSnippet title="Request · cURL" language="bash" highlightLines={[1,2]} focusedLineNumbers={[2]} code={request}/><h3>Example response</h3><CodeSnippet title="Response · JSON" language="json" highlightLines={[3,4]} focusedLineNumbers={[4]} code={response}/></article>
      <article className="surface"><h2>Responses and errors</h2><ul className="muted"><li><code>200</code> — query succeeded, including when no events match.</li><li><code>400</code> — invalid date, event ID, or range longer than 31 days.</li><li><code>401</code> — missing, expired, revoked or invalid token.</li><li><code>403</code> — token does not include events scope.</li><li><code>429</code> — rate limit exceeded.</li></ul></article>
    </section>
  </main><SiteFooter/></>;
}
