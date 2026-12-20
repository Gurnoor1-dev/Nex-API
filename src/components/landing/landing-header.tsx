"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { AccessLink } from "@/components/access-link";
import { ArrowUpRight } from "./icons";

const LINKS = [
  { href: "/docs", label: "Documentation", hint: "Guides and API reference" },
  { href: "/docs/quickstart", label: "Quickstart", hint: "Your first request" },
  { href: "/sandbox", label: "Sandbox", hint: "Try the API with mock data" },
  { href: "/pricing", label: "Pricing", hint: "Free and Pro" },
  { href: "/status", label: "Status", hint: "Service information" },
  { href: "/changelog", label: "Changelog", hint: "What changed" },
  { href: "/contact", label: "Contact", hint: "Talk to the team" },
] as const;

function Badge({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="nx-badge" aria-label="NEX API home">
      <span className="nx-badge-mark"><img src="/images/nex-square.png" alt="" width={26} height={24} /></span>
      <span className="nx-badge-text">NEX<em>API</em></span>
    </Link>
  );
}

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const html = document.documentElement;
    if (open) {
      wasOpen.current = true;
      html.style.overflow = "hidden";
      const first = menuRef.current?.querySelector<HTMLElement>("a, button");
      // Wait for the reveal to begin so focus doesn't scroll the overlay.
      const t = window.setTimeout(() => first?.focus({ preventScroll: true }), 60);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        if (e.key !== "Tab") return;
        const nodes = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
        if (!nodes.length) return;
        const firstNode = nodes[0];
        const lastNode = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === firstNode) { e.preventDefault(); lastNode.focus(); }
        else if (!e.shiftKey && document.activeElement === lastNode) { e.preventDefault(); firstNode.focus(); }
      };
      document.addEventListener("keydown", onKey);
      return () => {
        window.clearTimeout(t);
        document.removeEventListener("keydown", onKey);
        html.style.overflow = "";
      };
    }
    if (wasOpen.current) { wasOpen.current = false; buttonRef.current?.focus({ preventScroll: true }); }
  }, [open, close]);

  return (
    <>
      <header className="nx-header nx-hero-in" style={{ "--d": "0.15s" } as CSSProperties}>
        <Badge />
        <nav className="nx-header-links" aria-label="Primary">
          <Link href="/docs">Docs</Link>
          <Link href="/sandbox">Sandbox</Link>
          <Link href="/pricing">Pricing</Link>
        </nav>
        <div className="nx-header-actions">
          <AccessLink className="nx-btn nx-btn--primary nx-btn--sm nx-header-cta">Get API access</AccessLink>
          <button
            ref={buttonRef}
            type="button"
            className="nx-menu-btn"
            aria-expanded={open}
            aria-controls="nx-menu"
            onClick={() => setOpen(true)}
          >
            <span className="nx-menu-btn-label">Menu</span>
            <span className="nx-menu-btn-ring" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </header>

      <div
        id="nx-menu"
        ref={menuRef}
        className="nx-menu"
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        <div className="nx-menu-top">
          <Badge />
          <button type="button" className="nx-menu-btn nx-menu-btn--close" onClick={close}>
            <span className="nx-menu-btn-label">Close</span>
            <span className="nx-menu-btn-ring is-x" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
        <div className="nx-menu-body">
          <ol className="nx-menu-list">
            {LINKS.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as CSSProperties}>
                <Link href={l.href} onClick={close}>
                  <span className="nx-menu-index">{String(i + 1).padStart(2, "0")}</span>
                  <span className="nx-menu-label">{l.label}</span>
                  <span className="nx-menu-hint">{l.hint}</span>
                  <ArrowUpRight size={26} className="nx-menu-arrow" />
                </Link>
              </li>
            ))}
          </ol>
          <aside className="nx-menu-aside">
            <p className="nx-eyebrow">Base URL</p>
            <code>nex.veyro-group.com/v1</code>
            <AccessLink className="nx-btn nx-btn--primary">Get API access</AccessLink>
            <p className="nx-menu-legal"><Link href="/legal/terms" onClick={close}>Terms</Link><Link href="/legal/privacy" onClick={close}>Privacy</Link><Link href="/legal/refund" onClick={close}>Refunds</Link><Link href="/legal/acceptable-use" onClick={close}>Acceptable use</Link></p>
          </aside>
        </div>
      </div>
    </>
  );
}
