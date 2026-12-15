import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const types = [
  ["string", "UTF-8 text. IDs, names, URLs and ISO timestamps are returned as strings."],
  ["number", "JSON numeric value. Counts and measured values are numbers, not quoted strings."],
  ["boolean", "true or false."],
  ["null", "A value is unavailable or not set. A nullable field is not guaranteed to contain a value."],
  ["array", "An ordered JSON list. For example, featured airport codes are returned as an array by the database model, and joined into a comma-separated string in the current schedule response."],
  ["object", "A named collection of properties, such as the AtcSchedule map keyed by YYYY-MM-DD."],
];

export default function DataTypes() {
  return <><SiteHeader/><main className="wrap">
    <section className="page-hero"><div className="eyebrow">DOCS / DATA TYPES</div><h1>Know what your <em>data means.</em></h1><p>Field types and enumerated values used by the NEX API and developer platform.</p></section>
    <section className="content-section">
      <article className="surface"><h2>JSON data types</h2>{types.map(([name,desc])=><div className="type-row" key={name}><code>{name}</code><p className="muted">{desc}</p></div>)}</article>
      <article className="surface"><h2>Event resource</h2><table className="data-table"><thead><tr><th>Field</th><th>Type</th><th>Nullable</th><th>Description</th></tr></thead><tbody>
        <tr><td>EventName</td><td>string</td><td>No</td><td>Published event title.</td></tr>
        <tr><td>EventDescription</td><td>string</td><td>No</td><td>Event description; may be empty.</td></tr>
        <tr><td>EventIfcLink</td><td>string | null</td><td>Yes</td><td>Infinite Flight Community event URL.</td></tr>
        <tr><td>EventImageLink</td><td>string | null</td><td>Yes</td><td>Public event image URL.</td></tr>
        <tr><td>EventStartTime</td><td>ISO 8601 string</td><td>No</td><td>Event start timestamp.</td></tr>
        <tr><td>EventEndTime</td><td>ISO 8601 string</td><td>No</td><td>Event end timestamp.</td></tr>
      </tbody></table></article>
      <article className="surface"><h2>ATC schedule resource</h2><table className="data-table"><thead><tr><th>Field</th><th>Type</th><th>Nullable</th><th>Description</th></tr></thead><tbody>
        <tr><td>StartDate / EndDate</td><td>YYYY-MM-DD string</td><td>No</td><td>Inclusive date range.</td></tr>
        <tr><td>AtcSchedule</td><td>object</td><td>No</td><td>Object keyed by date.</td></tr>
        <tr><td>Departure</td><td>string | null</td><td>Yes</td><td>Featured departure airport code.</td></tr>
        <tr><td>Arrival</td><td>string | null</td><td>Yes</td><td>Featured arrival airport code.</td></tr>
        <tr><td>FeaturedAirports</td><td>string</td><td>No</td><td>Comma-separated featured airport codes; empty string when none.</td></tr>
        <tr><td>Notes</td><td>string | null</td><td>Yes</td><td>Additional schedule notes.</td></tr>
      </tbody></table></article>
      <article className="surface"><h2>Enumerated values</h2>
        <div className="enum-block"><strong>OAuth client type</strong><code>confidential · public</code><p className="muted">Confidential clients authenticate on a trusted server. Public clients use PKCE.</p></div>
        <div className="enum-block"><strong>OAuth client status</strong><code>pending · approved · rejected · revoked</code><p className="muted">Only approved clients can authorize and use API tokens.</p></div>
        <div className="enum-block"><strong>Approval request status</strong><code>pending · approved · rejected</code><p className="muted">A client registration is held for review until an administrator responds.</p></div>\n        <div className="enum-block"><strong>Subscription status</strong><code>inactive · trialing · active · past_due · canceled · unpaid</code><p className="muted">Only an active subscription with a valid billing period is treated as Pro by rate limiting.</p></div>
        <div className="enum-block"><strong>HTTP methods in request logs</strong><code>GET · POST · PUT · PATCH · DELETE</code></div>
        <div className="enum-block"><strong>API scopes</strong><code>events · atc-schedule · events:write</code><p className="muted">events:write is an endpoint-specific restricted permission, not automatically granted when a client is approved for read access.</p></div>
      </article>
    </section>
  </main><SiteFooter/></>;
}
