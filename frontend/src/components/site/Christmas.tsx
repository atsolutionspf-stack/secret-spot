import { useEffect, useId, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { isChristmas } from "@/lib/christmas";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SEEN_KEY = "ss_christmas_notice_2026";

function noticeSeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Special opening hours, shown on arrival (once per visit). */
export function ChristmasNotice() {
  const { t } = useI18n();
  const [open, setOpen] = useState(() => isChristmas() && !noticeSeen());
  const closeRef = useRef<HTMLButtonElement>(null);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Storage blocked: the notice simply shows again on the next load.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/75" />
        <DialogPrimitive.Popup
          data-testid="christmas-notice"
          initialFocus={closeRef}
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0c0b0b] shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 md:w-[min(68rem,calc(100vw-4rem),calc((100dvh-8rem)*1.776))]"
        >
          <DialogTitle className="sr-only">{t.christmas.title}</DialogTitle>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <picture>
              <source media="(min-width: 768px)" srcSet="/horario-navidad.webp" width={1671} height={941} />
              <img src="/horario-navidad-movil.webp" width={720} height={1356} alt={t.christmas.alt} className="block h-auto w-full" />
            </picture>
          </div>
          <div className="flex shrink-0 justify-center border-t border-white/10 p-3">
            <DialogPrimitive.Close
              ref={closeRef}
              data-testid="christmas-notice-enter"
              className="h-11 w-full rounded-full bg-neon px-8 font-heading text-sm font-bold uppercase tracking-wide text-white outline-none transition-colors hover:bg-neon-soft focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black md:w-auto"
            >
              {t.christmas.enter}
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Close
            aria-label={t.christmas.close}
            data-testid="christmas-notice-close"
            className="absolute right-2 top-2 inline-flex size-11 items-center justify-center rounded-full bg-black/70 text-white outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <XIcon className="size-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; alpha: number };

/** Light snowfall over the page. Never intercepts clicks; off with reduced motion. */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      // Mobile browsers fire resize as the address bar hides: keep the flakes unless the width changes.
      const widthChanged = window.innerWidth !== w;
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#fff";
      if (!widthChanged) return;
      flakes = Array.from({ length: Math.min(80, Math.round(w / 14) + 12) }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.8 + depth * 2,
          vy: 18 + depth * 34,
          sway: 6 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + depth * 0.5,
        };
      });
    };

    const draw = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        if (f.y > h + 5) {
          f.y = -5;
          f.x = Math.random() * w;
        }
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(now / 1600 + f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (!isChristmas()) return null;
  return <canvas ref={ref} aria-hidden="true" data-testid="snowfall" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />;
}

/** Snow settled on the top corner of a block. The parent must be `relative` and not clip overflow. */
export function SnowCap({ side = "left", className }: { side?: "left" | "right"; className?: string }) {
  // Unique per instance: a shared gradient id breaks when its owner is display:none.
  const gradientId = useId();
  if (!isChristmas()) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 44"
      className={cn("pointer-events-none absolute -top-[15px] z-10 w-40 sm:w-[180px]", side === "left" ? "-left-1.5" : "-right-1.5 -scale-x-100", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#eef4fb" />
          <stop offset="1" stopColor="#b9cbe0" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M3 38C-1 30 1 19 10 14C17 7 28 9 36 6C46 1 58 3 66 5C76 2 88 4 95 8C105 6 116 8 124 11C134 10 146 12 154 14C164 14 172 15 179 16.500C172 18 164 18 157 18.500C151 22 145 20 138 20.500C131 25 122 24 116 21.500C108 23 104 28 96 26C89 25 85 21 77 23C70 28 62 30 55 26C48 24 43 25 38 28C31 31 24 25 18 30C14 33 14 42 9 43C5 44 4 41 3 38Z"
      />
      <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".9" d="M9 19C17 11 28 12 38 9C48 5 58 6 67 8.500M76 7.500C84 6 90 8 96 11" />
    </svg>
  );
}

/** Sits on the first "S" of the logo artwork; sized relative to the logo, whose parent must be `relative`. */
export function SantaHat() {
  if (!isChristmas()) return null;
  return (
    <svg aria-hidden="true" data-testid="santa-hat" viewBox="0 0 48 38" className="pointer-events-none absolute -top-[11%] left-[3%] w-[19%] -rotate-12">
      <path fill="#d81f2a" d="M11 27C13 13 22 3 32 4C40 5 44 13 43 23C40 19 37 16 34 16C37 20 38 24 38 28Z" />
      <path fill="#a5121c" d="M34 16C31 14 28 14 25 16C30 18 34 22 35 28L38 28C38 24 37 20 34 16Z" />
      <rect x="7" y="25" width="34" height="9.5" rx="4.75" fill="#fff" />
      <circle cx="43" cy="24" r="4.5" fill="#fff" />
    </svg>
  );
}

const BULBS = ["#FFD27A", "#FF6B4A", "#FFD27A", "#7BD88F"];

// Enough 240px swags to cover ultra-wide screens; the container clips the rest.
const SWAGS = Array.from({ length: 16 }, (_, i) => i);

/** String of lights under the header. */
export function StringLights() {
  if (!isChristmas()) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-14 z-10 flex overflow-hidden">
      {SWAGS.map((s) => (
        <svg key={s} viewBox="0 0 240 56" className="w-60 shrink-0">
          <path d="M0 4Q120 52 240 4" fill="none" stroke="#3b3f46" strokeWidth="1.5" />
          {[30, 75, 120, 165, 210].map((x, i) => {
            const k = x / 240;
            const y = 4 * (1 - k) ** 2 + 104 * k * (1 - k) + 4 * k * k;
            const color = BULBS[(s * 5 + i) % BULBS.length];
            return (
              <g key={x} className="animate-twinkle" style={{ animationDelay: `${((s * 5 + i) % 7) * -0.6}s` }}>
                <circle cx={x} cy={y + 8} r="11" fill={color} opacity=".18" />
                <rect x={x - 2} y={y - 1} width="4" height="5" rx="1" fill="#3b3f46" />
                <ellipse cx={x} cy={y + 8.5} rx="3.6" ry="5" fill={color} />
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}
