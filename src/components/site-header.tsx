"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, CalendarDays, Code2, Command, Moon, PanelLeftClose, Sun, X } from "lucide-react";

const links = [
  { label: "Overview", href: "/", icon: Command },
  { label: "Documentation", href: "/docs", icon: BookOpen },
  { label: "Pricing", href: "/pricing", icon: Code2 },
  { label: "Sandbox", href: "/sandbox", icon: CalendarDays },
  { label: "Status", href: "/status", icon: PanelLeftClose },
  { label: "Changelog", href: "/changelog", icon: ArrowUpRight },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("nex-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = saved ? saved === "dark" : prefersDark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("sidebar-visible");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("sidebar-visible");
    };
  }, [open]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    window.localStorage.setItem("nex-theme", next ? "dark" : "light");
  }

  return <>
    <header className="site-header wrap nex-header">
      <Link className="brand-glyph header-logo" href="/" aria-label="NEX home">
        <img src="/images/nex-square.png" alt="NEX"/>
      </Link>
      <div className="nex-header-right">
        <span className="header-caption">INFINITE FLIGHT DATA</span>
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"}>
          {dark ? <Sun size={17} strokeWidth={1.8}/> : <Moon size={17} strokeWidth={1.8}/>}
        </button>
        <button className="sidebar-trigger" type="button" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}>
          <span/><span/>
        </button>
      </div>
    </header>

    <div className={"sidebar-backdrop" + (open ? " is-visible" : "")} onClick={() => setOpen(false)} aria-hidden="true"/>
    <aside className={"nex-sidebar" + (open ? " is-open" : "")} aria-label="Main navigation" aria-hidden={!open}>
      <div className="sidebar-top">
        <Link className="sidebar-brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-glyph"><img src="/images/nex-square.png" alt=""/></span>
          <span>NEX <small>DEVELOPER PLATFORM</small></span>
        </Link>
        <button className="sidebar-close" type="button" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={19}/></button>
      </div>
      <div className="sidebar-section-label">WORKSPACE</div>
      <nav className="sidebar-links">
        {links.map(({label, href, icon: Icon}) => <Link href={href} key={href} onClick={() => setOpen(false)}>
          <Icon size={17} strokeWidth={1.7}/><span>{label}</span><ArrowUpRight className="sidebar-link-arrow" size={14}/>
        </Link>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-parent"><span className="parent-dot"/> PART OF VEYRO</div>
        <Link className="sidebar-access" href="/login" onClick={() => setOpen(false)}>Get API access <ArrowUpRight size={16}/></Link>
        <button className="sidebar-theme" type="button" onClick={toggleTheme}>
          {dark ? <Sun size={16}/> : <Moon size={16}/>}
          <span>{dark ? "Light appearance" : "Dark appearance"}</span>
          <span className={"theme-state" + (dark ? " active" : "")}>{dark ? "ON" : "OFF"}</span>
        </button>
      </div>
    </aside>
  </>;
}
