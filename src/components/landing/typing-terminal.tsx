"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Line = { kind: "cmd" | "cont" | "out" | "note"; text: string };

const isTyped = (kind: Line["kind"]) => kind === "cmd" || kind === "cont";

const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(-?\d+(?:\.\d+)?)\b|\b(true|false|null)\b/g;

/** Tiny JSON-ish highlighter: keys, strings, numbers, literals. */
function highlight(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[1]) {
      out.push(<span key={key++} className={m[2] ? "tk-key" : "tk-str"}>{m[1]}</span>);
      if (m[2]) out.push(m[2]);
    } else if (m[3]) {
      out.push(<span key={key++} className="tk-num">{m[3]}</span>);
    } else if (m[4]) {
      out.push(<span key={key++} className="tk-lit">{m[4]}</span>);
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderLine(line: Line, text: string): ReactNode {
  if (line.kind === "note") return <span className="tk-note">{text}</span>;
  if (line.kind === "cmd") return <><span className="tk-prompt">$ </span>{text}</>;
  if (line.kind === "cont") return <><span className="tk-prompt">{"  "}</span>{text}</>;
  return highlight(text);
}

/**
 * Types a request, then reveals the response line by line once it scrolls into view.
 * The full text is rendered on the server (and for reduced motion), so it is always
 * readable; the typing is purely progressive enhancement.
 */
export function TypingTerminal({ lines, title, footer }: { lines: Line[]; title: string; footer: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const total = lines.reduce((n, l) => n + (isTyped(l.kind) ? l.text.length : 1), 0);
  const [step, setStep] = useState(total);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current;
    if (reduce || !el) return;
    setStep(0);
    let timer = 0;
    let n = 0;
    // Work out the delay before each unit: fast per-character, slower per response line.
    const delays: number[] = [];
    for (const l of lines) {
      if (isTyped(l.kind)) for (let i = 0; i < l.text.length; i++) delays.push(i === 0 ? 260 : 22 + ((i * 7) % 5) * 6);
      else delays.push(l.kind === "note" ? 520 : 130);
    }
    const run = () => {
      n += 1;
      setStep(n);
      if (n < total) timer = window.setTimeout(run, delays[n] ?? 100);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(run, 500);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [lines, total]);

  // Map the global step onto each line.
  let remaining = step;
  const done = step >= total;
  const rows = lines.map((line, i) => {
    let text = "";
    let visible = false;
    if (isTyped(line.kind)) {
      const n = Math.min(remaining, line.text.length);
      remaining -= n;
      text = line.text.slice(0, n);
      visible = n > 0 || i === 0;
    } else {
      visible = remaining > 0;
      if (visible) { remaining -= 1; text = line.text; }
    }
    return { line, text, visible, key: i };
  });
  const lastVisible = rows.reduce((acc, r) => (r.visible ? r.key : acc), 0);

  return (
    <div ref={rootRef} className="nx-term" data-done={done ? "true" : "false"}>
      <div className="nx-term-bar">
        <span className="nx-term-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="nx-term-title">{title}</span>
        <span className="nx-term-tag">Example</span>
      </div>
      <pre className="nx-term-body" aria-label={lines.map((l) => l.text).join("\n")}>
        <code aria-hidden="true">
          {rows.map((r) => (
            <span key={r.key} className="nx-term-line" data-kind={r.line.kind} hidden={!r.visible}>
              {renderLine(r.line, r.text)}
              {r.key === lastVisible && <span className="nx-caret" />}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      <div className="nx-term-foot"><span>{footer}</span><span>JSON · UTF-8</span></div>
    </div>
  );
}
