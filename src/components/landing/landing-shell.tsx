"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Landing shell: owns the logo "water fill" intro and every ambient interaction
 * (scroll reveal, pointer light, tilt, magnetic buttons, count-ups).
 *
 * Page markup stays server-rendered and is passed in as children. All effects are
 * progressive enhancement: without JS (or with reduced motion) the page is fully
 * readable, because hidden states only apply once `data-motion="full"` is set.
 */

type Phase = "loading" | "seal" | "exit" | "done";

// Keep in sync with the transition durations in landing.css.
const MIN_FILL_MS = 2800;
const MAX_WAIT_MS = 7000;
const SEAL_MS = 650;
const EXIT_MS = 1450;

// Module-level on purpose: the intro plays once per full page load, not on every
// client-side navigation back to "/".
let introPlayed = false;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function LandingShell({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>(() => (introPlayed ? "done" : "loading"));

  /* ---------- Intro state machine ---------- */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (phase === "done") {
      introPlayed = true;
      return;
    }
    if (phase === "seal") {
      const t = window.setTimeout(() => setPhase("exit"), reduce ? 120 : SEAL_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === "exit") {
      const t = window.setTimeout(() => setPhase("done"), reduce ? 180 : EXIT_MS);
      return () => window.clearTimeout(t);
    }

    // phase === "loading": fill the logo like a cup of water. The fill follows a
    // gentle time curve but never passes 90% until the background image, fonts and
    // window load have really finished, so 100% always means "ready".
    const root = rootRef.current;
    const minMs = reduce ? 700 : MIN_FILL_MS;
    let raf = 0;
    let ready = false;
    let cancelled = false;
    let p = 0;
    const t0 = performance.now();
    let last = t0;

    const bgImg = root?.querySelector<HTMLImageElement>(".nx-bg-img");
    const imgReady = !bgImg || (bgImg.complete && bgImg.naturalWidth > 0)
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          bgImg.addEventListener("load", () => resolve(), { once: true });
          bgImg.addEventListener("error", () => resolve(), { once: true });
        });
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const windowReady = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
    Promise.all([imgReady, fontsReady, windowReady]).then(() => { ready = true; }).catch(() => { ready = true; });
    const hardCap = window.setTimeout(() => { ready = true; }, MAX_WAIT_MS);

    const paint = (value: number) => {
      loaderRef.current?.style.setProperty("--p", value.toFixed(4));
      if (counterRef.current) counterRef.current.textContent = String(Math.min(100, Math.floor(value * 100 + 0.0001)));
    };
    paint(0);

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(64, now - last);
      last = now;
      const timeP = easeInOutSine(clamp01((now - t0) / minMs));
      const target = ready ? timeP : Math.min(timeP, 0.9);
      p += (target - p) * (1 - Math.exp(-dt / 140));
      if (ready && timeP >= 1 && p > 0.996) {
        paint(1);
        setPhase("seal");
        return;
      }
      paint(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(hardCap);
    };
  }, [phase]);

  /* ---------- Ambient interactions ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    root.dataset.motion = reduce ? "reduced" : "full";

    const bg = root.querySelector<HTMLElement>(".nx-bg");
    const progress = root.querySelector<HTMLElement>(".nx-progress");
    const cleanups: Array<() => void> = [];

    // Scroll: header state, scroll progress bar, background parallax and darkening.
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const vh = window.innerHeight;
        const max = document.documentElement.scrollHeight - vh;
        root.dataset.scrolled = y > 40 ? "1" : "0";
        bg?.style.setProperty("--sy", String(Math.round(Math.min(y, vh))));
        bg?.style.setProperty("--hp", clamp01(y / (vh * 0.9)).toFixed(3));
        progress?.style.setProperty("--scroll", max > 0 ? clamp01(y / max).toFixed(4) : "0");
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    });

    // Scroll reveal.
    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          revealIO.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => revealIO.observe(el));
    cleanups.push(() => revealIO.disconnect());

    // Count-ups (final value is already in the server HTML).
    const countIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          countIO.unobserve(el);
          const target = parseFloat(el.dataset.count ?? "0");
          const decimals = parseInt(el.dataset.decimals ?? "0", 10);
          const start = performance.now();
          const duration = 1700;
          const step = (now: number) => {
            const t = clamp01((now - start) / duration);
            el.textContent = (target * easeOutExpo(t)).toFixed(decimals);
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.6 },
    );
    if (!reduce) {
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        el.textContent = (0).toFixed(parseInt(el.dataset.decimals ?? "0", 10));
        countIO.observe(el);
      });
    }
    cleanups.push(() => countIO.disconnect());

    if (!reduce && finePointer) {
      // Pointer light + background parallax, eased in a rAF loop that sleeps when settled.
      let tx = 0.5, ty = 0.5, cx = 0.5, cy = 0.5, raf = 0;
      const loop = () => {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        bg?.style.setProperty("--mx", cx.toFixed(4));
        bg?.style.setProperty("--my", cy.toFixed(4));
        raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
      };
      const onMove = (e: PointerEvent) => {
        tx = e.clientX / window.innerWidth;
        ty = e.clientY / window.innerHeight;
        if (!raf) raf = requestAnimationFrame(loop);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        cancelAnimationFrame(raf);
      });

      // Card spotlight + tilt.
      root.querySelectorAll<HTMLElement>("[data-spotlight]").forEach((el) => {
        const tilt = el.hasAttribute("data-tilt");
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--cx", `${e.clientX - r.left}px`);
          el.style.setProperty("--cy", `${e.clientY - r.top}px`);
          if (tilt) {
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(1100px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
          }
        };
        const leave = () => { el.style.transform = ""; };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });

      // Magnetic buttons.
      root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          el.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
        };
        const leave = () => { el.style.translate = ""; };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const loading = phase !== "done";

  return (
    <div ref={rootRef} className="nx-landing" data-intro={phase}>
      {loading && (
        <>
          <div ref={loaderRef} className="nx-loader" role="status" aria-live="polite" aria-label="Loading NEX">
            <div className="nx-loader-core">
              <div className="nx-logo-glow">
                <div className="nx-logo-fill">
                  <div className="nx-logo-base" />
                  <div className="nx-water">
                    <i className="nx-wave nx-wave--back" />
                    <i className="nx-wave nx-wave--front" />
                    <div className="nx-water-body" />
                  </div>
                </div>
              </div>
            </div>
            <p className="nx-loader-meta" aria-hidden="true">
              <span className="nx-loader-count"><span ref={counterRef}>0</span><b>%</b></span>
              <small>Preparing NEX</small>
            </p>
          </div>
          <div className="nx-frame" aria-hidden="true" />
        </>
      )}
      <div className="nx-world" inert={loading ? true : undefined}>
        <div className="nx-progress" aria-hidden="true" style={{ "--scroll": 0 } as CSSProperties} />
        {children}
      </div>
    </div>
  );
}
