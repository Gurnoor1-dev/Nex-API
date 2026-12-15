"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, BookOpen, CalendarDays, ChevronDown, ChevronUp, Code2, Command, Moon, PanelLeftClose, Sun, X } from "lucide-react";

const links = [
  { label: "Overview", href: "/", icon: Command },
  { label: "Pricing", href: "/pricing", icon: Code2 },
  { label: "Sandbox", href: "/sandbox", icon: CalendarDays },
  { label: "Status", href: "/status", icon: PanelLeftClose },
  { label: "Changelog", href: "/changelog", icon: ArrowUpRight },
];
const docLinks = [
  { label: "Overview", href: "/docs" },
  { label: "Authorization", href: "/docs/authorization" },
  { label: "Data types", href: "/docs/data-types" },
  { label: "GET · Events", href: "/docs/events" },
  { label: "GET · ATC schedule", href: "/docs/atc-schedule" },
  { label: "POST · Add event", href: "/docs/add-event" },
];

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
  try { window.localStorage.setItem("veyro-theme", dark ? "dark" : "light"); } catch {}
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const initial = root.dataset.theme === "dark" || root.classList.contains("dark");
    setDark(initial);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      if (!window.localStorage.getItem("veyro-theme")) {
        root.classList.toggle("dark", event.matches);
        root.dataset.theme = event.matches ? "dark" : "light";
        setDark(event.matches);
      }
    };
    media.addEventListener?.("change", onSystemChange);
    return () => media.removeEventListener?.("change", onSystemChange);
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
    applyTheme(next);
  }

  return <>
    <header className="site-header nex-header">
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
        {links.slice(0,1).map(({label, href, icon: Icon}) => <Link href={href} key={href} onClick={() => setOpen(false)}>
          <Icon size={17} strokeWidth={1.7}/><span>{label}</span><ArrowUpRight className="sidebar-link-arrow" size={14}/>
        </Link>)}
        <div className="sidebar-doc-group">
          <button className="sidebar-doc-toggle" type="button" onClick={() => setDocsOpen(v => !v)} aria-expanded={docsOpen} aria-controls="sidebar-doc-links">
            <BookOpen size={17} strokeWidth={1.7}/><span>Documentation</span>
            {docsOpen ? <ChevronUp className="sidebar-doc-chevron" size={15}/> : <ChevronDown className="sidebar-doc-chevron" size={15}/>}
          </button>
          <div id="sidebar-doc-links" className={"sidebar-doc-links" + (docsOpen ? " is-expanded" : "")} aria-hidden={!docsOpen}>
            {docLinks.map(item => <Link href={item.href} key={item.href} onClick={() => setOpen(false)} tabIndex={docsOpen ? 0 : -1}>{item.label}</Link>)}
          </div>
        </div>
        {links.slice(1).map(({label, href, icon: Icon}) => <Link href={href} key={href} onClick={() => setOpen(false)}>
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

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark" || document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    applyTheme(next);
  }
  return <button className="theme-toggle" type="button" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"}>
    {dark ? <Sun size={16}/> : <Moon size={16}/>}
  </button>;
}
