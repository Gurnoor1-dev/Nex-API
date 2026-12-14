"use client";
import Link from "next/link";
import {useState} from "react";

const links = [["Product", "/"], ["Docs", "/docs"], ["Pricing", "/pricing"], ["Sandbox", "/sandbox"], ["Status", "/status"], ["Changelog", "/changelog"]];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header wrap">
      <Link className="wordmark" href="/" onClick={() => setOpen(false)} aria-label="NEX home">
        <span className="brand-glyph"><img src="/images/nex-square.png" alt="" /></span>
        <span>NEX</span><small>/ VEYRO</small>
      </Link>
      <nav className={"site-nav" + (open ? " open" : "")} aria-label="Main navigation">
        {links.map(([label, href]) => <Link href={href} key={href} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link href="/login">Sign in</Link>
        <Link className="button primary" href="/login">Get API access <span aria-hidden="true">↗</span></Link>
        <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </div>
    </header>
  );
}
