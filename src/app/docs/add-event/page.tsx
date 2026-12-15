import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function AddEventDocs() {
  return <><SiteHeader/><main className="wrap"><section className="page-hero"><div className="eyebrow">DOCS / ENDPOINTS / RESTRICTED WRITE</div><h1>Submit a community <em>event.</em></h1><p>This endpoint is not generally available. It can be called only by a client whose request for this exact endpoint has been reviewed and approved by a NEX administrator.</p></section><section className="content-section">
    <article className="surface"><div className="endpoint-doc-heading"><span className="method-chip post">POST</span><code>/v1/events</code><span className="restricted-tag">ADMIN APPROVAL REQUIRED</span></div><p className="muted">Required scope: <code>events:write</code>. The scope is issued only after endpoint-specific review. Approval for GET /v1/events does not grant permission to create events.</p><h3>How to request access</h3><ol className="docs-steps"><li><strong>Open the client creation page</strong><span>Go to <Link href="/dashboard/access" className="inline-link">API Access</Link> in your developer dashboard.</span></li><li><strong>Select POST · Add event</strong><span>Choose the restricted write permission in the scope selector.</span></li><li><strong>Explain your use case</strong><span>Provide why your application needs to submit events and describe the position or role you hold in the Infinite Flight Community, including the organization or event team where relevant.</span></li><li><strong>Wait for review</strong><span>The request is sent to NEX administrators. Access is not active until an administrator approves the application and this endpoint permission.</span></li></ol></article>
    <article className="surface"><h2>Request body</h2><table className="data-table"><thead><tr><th>Field</th><th>Type</th><th>Required</th><th>Validation</th></tr></thead><tbody>
      <tr><td>EventName</td><td>string</td><td>Yes</td><td>Trimmed, 2–180 characters.</td></tr>
      <tr><td>EventDescription</td><td>string</td><td>No</td><td>Maximum 4,000 characters; defaults to an empty string.</td></tr>
      <tr><td>EventIfcLink</td><td>URL or null</td><td>No</td><td>Valid absolute URL; omitted or null is allowed.</td></tr>
      <tr><td>EventImageLink</td><td>URL or null</td><td>No</td><td>Valid absolute URL; omitted or null is allowed.</td></tr>
      <tr><td>EventStartTime</td><td>ISO 8601 string</td><td>Yes</td><td>Valid timestamp with timezone recommended.</td></tr>
      <tr><td>EventEndTime</td><td>ISO 8601 string</td><td>Yes</td><td>Must be later than EventStartTime.</td></tr>
    </tbody></table><p className="muted">Unknown properties are rejected. The event creator is derived from the authenticated client owner; do not send a user ID or created_by value.</p></article>
    <article className="surface"><h2>Example request</h2><pre className="code-block">{`curl -X POST "https://nex.veyro-group.com/v1/events" \\\
  -H "Authorization: Bearer $NEX_TOKEN" \\\
  -H "Content-Type: application/json" \\\
  -d '{
    "EventName": "Community Fly-in",
    "EventDescription": "A community group flight.",
    "EventIfcLink": "https://community.infiniteflight.com/",
    "EventImageLink": null,
    "EventStartTime": "2026-12-20T17:00:00Z",
    "EventEndTime": "2026-12-20T19:00:00Z"
  }'`}</pre><h3>Successful response</h3><pre className="code-block">{`{
  "data": {
    "id": "generated-event-uuid",
    "event_name": "Community Fly-in",
    "event_description": "A community group flight.",
    "event_start_time": "2026-12-20T17:00:00+00:00",
    "event_end_time": "2026-12-20T19:00:00+00:00"
  }
}`}</pre><p className="muted">Response is illustrative. The server returns the inserted event row; the ID and timestamps are generated or normalized by the database.</p></article>
    <article className="surface"><h2>Responses and errors</h2><ul className="muted"><li><code>201</code> — event created.</li><li><code>400</code> — invalid JSON fields, malformed URL or invalid time range.</li><li><code>401</code> — missing or invalid token.</li><li><code>403</code> — missing events:write scope or endpoint-specific approval has not been granted.</li><li><code>413</code> — request body exceeds 16 KB.</li><li><code>429</code> — rate limit exceeded.</li><li><code>500</code> — event could not be saved.</li></ul></article>
  </section></main><SiteFooter/></>;
}
