import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CodeSnippet } from "@/components/docs/code-snippet";

const request = 'curl "https://nex.veyro-group.com/v1/atc-schedule?Timeline=2026-12-15/2026-12-21" \\\n  -H "Authorization: Bearer $NEX_TOKEN"';
const response = `{
  "StartDate": "2026-12-15",
  "EndDate": "2026-12-21",
  "AtcSchedule": {
    "2026-12-15": {
      "Departure": "EGLL",
      "Arrival": "LFPG",
      "FeaturedAirports": "EDDF, EHAM",
      "Notes": "Example notes"
    }
  }
}`;

export default function AtcScheduleDocs() {
  return <><SiteHeader/><main className="nex-page">
    <section className="page-hero"><div className="nex-kicker">DOCS / ENDPOINTS / ATC SCHEDULE</div><h1>Read the IFATC <em>schedule.</em></h1><p>Retrieve daily featured airport and schedule notes maintained for the Infinite Flight ATC community.</p></section>
    <section className="content-section">
      <article className="surface"><div className="endpoint-doc-heading"><span className="method-chip get">GET</span><code>/v1/atc-schedule</code></div><p className="muted">Required scope: <code>atc-schedule</code>. Authentication: Bearer token.</p><h3>Query parameters</h3><table className="data-table"><thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Behaviour</th></tr></thead><tbody><tr><td>Timeline</td><td>YYYY-MM-DD/YYYY-MM-DD</td><td>No</td><td>Inclusive start and end dates. Maximum range: 366 days.</td></tr></tbody></table><p className="muted">When omitted, the API returns from the current UTC date through one calendar month later. Invalid dates, reversed ranges or ranges over 366 days return HTTP 400.</p></article>
      <article className="surface"><h2>Example request</h2><CodeSnippet title="Request · cURL" language="bash" highlightLines={[1,2]} focusedLineNumbers={[2]} code={request}/><h3>Example response</h3><CodeSnippet title="Response · JSON" language="json" highlightLines={[4,5,6]} focusedLineNumbers={[5]} code={response}/><p className="muted">Illustrative response only. Dates without a schedule record are omitted from AtcSchedule.</p></article>
      <article className="surface"><h2>Responses and errors</h2><ul className="muted"><li><code>200</code> — schedule query succeeded.</li><li><code>400</code> — malformed Timeline, invalid dates, reversed range or range above 366 days.</li><li><code>401</code> — missing or invalid token.</li><li><code>403</code> — missing atc-schedule scope.</li><li><code>429</code> — rate limit exceeded.</li><li><code>500</code> — schedule data could not be read.</li></ul></article>
    </section>
  </main><SiteFooter/></>;
}
