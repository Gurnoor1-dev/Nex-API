import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function EventsDocs() {
  return <><SiteHeader/><main className="wrap"><section className="page-hero"><div className="eyebrow">DOCS / ENDPOINTS / EVENTS</div><h1>Read community <em>events.</em></h1><p>Retrieve published Infinite Flight community events using a scoped access token.</p></section><section className="content-section">
    <article className="surface"><div className="endpoint-doc-heading"><span className="method-chip get">GET</span><code>/v1/events</code></div><p className="muted">Required scope: <code>events</code>. Authentication: Bearer token. Returns events whose time range overlaps the requested window.</p><h3>Query parameters</h3><table className="data-table"><thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Behaviour</th></tr></thead><tbody><tr><td>Date</td><td>YYYY-MM-DD</td><td>No</td><td>Returns events overlapping that UTC calendar day.</td></tr><tr><td>eventID</td><td>UUID</td><td>No</td><td>Returns the matching event, if it exists. Takes precedence over Date.</td></tr></tbody></table><p className="muted">If neither parameter is supplied, the API returns events overlapping the window from the current time through one calendar month later. Do not provide Date and eventID together.</p></article>
    <article className="surface"><h2>Example request</h2><pre className="code-block">{`curl "https://nex.veyro-group.com/v1/events?Date=2026-12-15" \\\
  -H "Authorization: Bearer $NEX_TOKEN" \\\
  -H "Accept: application/json"`}</pre><h3>Example response</h3><pre className="code-block">{`{
  "StartDate": "2026-12-15T00:00:00.000Z",
  "EndDate": "2026-12-16T00:00:00.000Z",
  "NumberOfEvents": 1,
  "Events": [{
    "EventName": "Community Fly-in",
    "EventDescription": "A sample event description.",
    "EventIfcLink": "https://community.infiniteflight.com/",
    "EventImageLink": null,
    "EventStartTime": "2026-12-15T17:00:00.000Z",
    "EventEndTime": "2026-12-15T19:00:00.000Z"
  }]
}`}</pre><p className="muted">The response above is illustrative only; actual values depend on published event records. An empty result returns NumberOfEvents: 0 and Events: [].</p></article>
    <article className="surface"><h2>Responses and errors</h2><ul className="muted"><li><code>200</code> — query succeeded, including when no events match.</li><li><code>400</code> — invalid Date format, invalid calendar date or malformed eventID.</li><li><code>401</code> — missing, expired, revoked or invalid token.</li><li><code>403</code> — token does not include events scope.</li><li><code>429</code> — rate limit exceeded.</li><li><code>500</code> — event data could not be read.</li></ul></article>
  </section></main><SiteFooter/></>;
}
