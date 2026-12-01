"use client";

/*
 * DocuMind waiting animations, in the app's paper-and-ink style.
 *  - ReadingLoader: a page is read top to bottom, the scan line passes and key lines get a marker highlight
 *  - DeckLoader:    slides are laid down one by one into a deck
 *  - ReadingInline: a small version for one line of status (chat search, summaries)
 * Pure SVG + CSS. Colors: ink, accent (teal), mark (yellow). Respects reduced motion.
 */

import { useEffect, useState } from "react";

const CSS = `
@keyframes dm-scan{0%{transform:translateY(0);opacity:0}8%{opacity:1}88%{opacity:1}100%{transform:translateY(86px);opacity:0}}
@keyframes dm-page{0%,100%{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(-2px,-2px) rotate(-6deg)}}
@keyframes dm-slide{0%{opacity:0;transform:translate(26px,-18px) rotate(8deg)}14%,80%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r))}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}
@keyframes dm-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.dm-l *{transform-box:fill-box}
@media (prefers-reduced-motion:reduce){.dm-l *{animation-duration:0s!important;animation-iteration-count:1!important}}
`;

function useCycle(n: number, every = 2300) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), every);
    return () => clearInterval(t);
  }, [n, every]);
  return i;
}

function useSlow(on: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, [on]);
  return slow;
}

// line widths of the page and which ones get highlighted (and when, as % of the cycle)
const LINES = [70, 92, 84, 60, 88, 78, 94, 52];
const MARKED: Record<number, number> = { 1: 18, 4: 48, 6: 68 };

function Page({ w = 96 }: { w?: number }) {
  return (
    <svg width={w} height={w * 1.25} viewBox="0 0 96 120" aria-hidden="true">
      <style>{Object.entries(MARKED).map(([k, a]) => `@keyframes dm-mark${k}{0%,${a}%{transform:scaleX(0)}${a + 9}%{transform:scaleX(1)}90%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}`).join("")}</style>
      {/* back page */}
      <rect x="14" y="8" width="72" height="104" rx="5" fill="var(--color-sunk)" stroke="var(--color-line)" style={{ transformOrigin: "50% 100%", animation: "dm-page 4s ease-in-out infinite" }} />
      {/* front page */}
      <rect x="8" y="6" width="76" height="108" rx="5" fill="var(--color-card)" stroke="var(--color-line)" />
      <path d="M68 6 L84 22 L68 22 Z" fill="var(--color-sunk)" stroke="var(--color-line)" strokeLinejoin="round" />
      {LINES.map((lw, i) => {
        const y = 30 + i * 10;
        const len = (lw / 100) * 60;
        return (
          <g key={i}>
            {i in MARKED && <rect x="14" y={y - 3.2} width={len + 4} height="7" rx="1.5" fill="var(--color-mark)" style={{ transformOrigin: "left center", animation: `dm-mark${i} 3.2s ease-out infinite` }} />}
            <rect x="16" y={y - 1} width={len} height="2.4" rx="1.2" fill="var(--color-ink)" opacity={i === 0 ? 0.7 : 0.28} />
          </g>
        );
      })}
      {/* scan line */}
      <g style={{ animation: "dm-scan 3.2s cubic-bezier(.45,0,.55,1) infinite" }}>
        <rect x="8" y="22" width="76" height="10" fill="url(#dm-glow)" />
        <rect x="8" y="27" width="76" height="1.4" fill="var(--color-accent)" />
      </g>
      <defs>
        <linearGradient id="dm-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity=".18" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ReadingLoader({ labels, slowHint, page = false }: { labels: string[]; slowHint?: string; page?: boolean }) {
  const i = useCycle(labels.length);
  const slow = useSlow(!!slowHint);
  return (
    <div role="status" aria-live="polite" className={`dm-l flex flex-col items-center justify-center gap-4 text-center ${page ? "min-h-[60vh]" : "py-6"}`}>
      <style>{CSS}</style>
      <Page w={page ? 110 : 84} />
      <p key={i} className="font-serif text-[15px] text-ink/80" style={{ animation: "dm-in .45s ease both" }}>{labels[i]}</p>
      {slowHint && <p className={`max-w-xs text-xs text-dim transition-opacity duration-700 ${slow ? "opacity-100" : "opacity-0"}`}>{slowHint}</p>}
    </div>
  );
}

export function ReadingInline({ label }: { label: string }) {
  return (
    <span role="status" className="dm-l inline-flex items-center gap-2.5 text-sm text-dim">
      <style>{CSS}</style>
      <Page w={22} />
      {label}
    </span>
  );
}

const SLIDES = [
  { x: "-22px", y: "6px", r: "-7deg" },
  { x: "0px", y: "0px", r: "0deg" },
  { x: "22px", y: "6px", r: "7deg" },
];

export function DeckLoader({ labels }: { labels: string[] }) {
  const i = useCycle(labels.length);
  return (
    <div role="status" aria-live="polite" className="dm-l flex flex-col items-center gap-4 rounded-2xl border border-line bg-card px-6 py-7 text-center">
      <style>{CSS}</style>
      <div className="relative h-[96px] w-[180px]">
        {SLIDES.map((s, k) => (
          <div key={k} className="absolute left-1/2 top-2 -ml-[56px] h-[70px] w-[112px] rounded-lg border border-line bg-paper p-2 shadow-sm"
            style={{ "--x": s.x, "--y": s.y, "--r": s.r, animation: `dm-slide 3.6s ${k * 0.5}s cubic-bezier(.3,.7,.3,1) infinite both` } as React.CSSProperties}>
            <span className="block h-1.5 w-1/2 rounded bg-ink/70" />
            <span className="mt-1.5 block h-1 w-[80%] rounded bg-ink/20" />
            <span className="mt-1 block h-1 w-[65%] rounded bg-ink/20" />
            <span className="absolute bottom-2 right-2 h-5 w-8 rounded bg-accent-soft" />
            <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-b-lg bg-accent" />
          </div>
        ))}
      </div>
      <p key={i} className="font-serif text-[15px] text-ink/80" style={{ animation: "dm-in .45s ease both" }}>{labels[i]}</p>
    </div>
  );
}
