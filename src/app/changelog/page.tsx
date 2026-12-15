import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function Changelog() {
  return <>
    <SiteHeader/>
    <main className="wrap">
      <section className="page-hero">
        <div className="eyebrow">WHAT&apos;S NEW</div>
        <h1>We just <em>launched.</em></h1>
        <p>We&apos;re just getting started. Keep an eye on this page or our Discord for the next NEX updates.</p>
      </section>
      <section className="content-section">
        <article className="surface launch-note">
          <div className="eyebrow">NEX · DEVELOPER PLATFORM</div>
          <h2>We just launched!</h2>
          <p className="muted">Keep an eye on this page or our <Link href="https://discord.gg/ygDwgCdm7z" target="_blank" rel="noreferrer" className="inline-link">Discord</Link> for our next updates.</p>
        </article>
      </section>
    </main>
    <SiteFooter/>
  </>;
}
