"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

export interface NavItem {
  label: string;
  href: string;
}

export interface SpotlightNavbarProps {
  items?: NavItem[];
  className?: string;
  onItemClick?: (item: NavItem, index: number) => void;
  defaultActiveIndex?: number;
}

export function SpotlightNavbar({
  items = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Pricing", href: "/pricing" },
  ],
  className = "",
  onItemClick,
  defaultActiveIndex = 0,
}: SpotlightNavbarProps) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);

  useEffect(() => {
    const match = items.findIndex((item) =>
      item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/")
    );
    if (match >= 0) setActiveIndex(match);
  }, [items, pathname]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const moveToActive = () => {
      const active = nav.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
      if (!active) return;
      const navRect = nav.getBoundingClientRect();
      const itemRect = active.getBoundingClientRect();
      nav.style.setProperty("--spotlight-x", `${itemRect.left - navRect.left + itemRect.width / 2}px`);
    };

    moveToActive();
    const observer = new ResizeObserver(moveToActive);
    observer.observe(nav);
    window.addEventListener("resize", moveToActive);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", moveToActive);
    };
  }, [activeIndex, items.length]);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const nav = navRef.current;
    if (!nav) return;
    const rect = nav.getBoundingClientRect();
    nav.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
    nav.style.setProperty("--spotlight-opacity", "1");
  };

  const handleMouseLeave = () => {
    const nav = navRef.current;
    if (!nav) return;
    const active = nav.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    if (active) {
      const navRect = nav.getBoundingClientRect();
      const itemRect = active.getBoundingClientRect();
      nav.style.setProperty("--spotlight-x", `${itemRect.left - navRect.left + itemRect.width / 2}px`);
    }
    nav.style.setProperty("--spotlight-opacity", "0");
  };

  return (
    <div className={`spotlight-nav-wrap ${className}`.trim()}>
      <nav ref={navRef} className="spotlight-nav" aria-label="Workspace navigation" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
        <div className="spotlight-nav-light" aria-hidden="true" />
        <div className="spotlight-nav-active" aria-hidden="true" />
        <ul>
          {items.map((item, index) => {
            const active = activeIndex === index;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  data-index={index}
                  aria-current={active ? "page" : undefined}
                  className={active ? "is-active" : ""}
                  onClick={() => {
                    setActiveIndex(index);
                    onItemClick?.(item, index);
                  }}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
