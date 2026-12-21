import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function RefundPolicy() {
  return (
    <>
      <SiteHeader />
      <main className="wrap">
        <section className="page-hero">
          <div className="eyebrow">LEGAL / REFUNDS</div>
          <h1>Payments and<br /><em>refunds.</em></h1>
          <p>This policy is a publication placeholder and is not a finalized consumer refund policy.</p>
        </section>
        <section className="content-section surface">
          <h2>Before purchasing</h2>
          <p className="muted">NEX offers paid API access as described on the Pricing page. The service operator must publish the applicable refund conditions, cancellation process, processing timelines and verified support contact before paid checkout is offered to the public.</p>
          <h2>Billing questions</h2>
          <p className="muted">If you notice an unexpected charge or a payment that did not activate the corresponding plan, retain the payment reference and use the verified support channel once it is published. Never send passwords, API tokens or client secrets with a billing request.</p>
          <h2>Important notice</h2>
          <p className="muted">This page does not promise automatic refunds or replace any rights that apply under local consumer-protection law. The final policy must be reviewed and completed by the service operator before public paid launch.</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
