import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href="/" className="footer-logo" aria-label="NEX home">
          <img className="footer-logo-white" src="/images/nex-full.png" alt="NEX"/>
          <img className="footer-logo-color" src="/images/nex-full.png" alt=""/>
        </Link>
        <p>Community data, made useful.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/docs">Documentation</Link><Link href="/pricing">Pricing</Link>
        <Link href="/contact">Contact</Link><Link href="/legal/terms">Terms</Link><Link href="/legal/privacy">Privacy</Link>
        <Link href="/legal/refund">Refunds</Link><Link href="/legal/acceptable-use">Acceptable use</Link><Link href="/legal/dpa">DPA</Link>
      </nav>
      <div className="footer-credit"><span>A product by</span><a href="https://veyro-group.com" target="_blank" rel="noreferrer" aria-label="VEYRO website"><img src="https://raw.githubusercontent.com/Gurnoor1-dev/VEYRO/main/public/logo.png" alt="VEYRO"/></a></div>
      <small>© {new Date().getFullYear()} NEX. Independent community platform. · API nex.veyro-group.com/v1</small>
    </footer>
  );
}