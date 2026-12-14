import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href="/" className="footer-logo" aria-label="NEX by VEYRO home">
          <img className="footer-logo-white" src="/images/nex-full.png" alt="" />
          <img className="footer-logo-color" src="/images/nex-full.png" alt="" />
        </Link>
        <p>Community data, made useful.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/docs">Documentation</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/legal/terms">Terms</Link>
        <Link href="/legal/privacy">Privacy</Link>
        <Link href="/legal/acceptable-use">Acceptable use</Link>
        <Link href="/legal/dpa">DPA</Link>
      </nav>
      <small>© {new Date().getFullYear()} VEYRO. Independent community platform.</small>
    </footer>
  );
}
