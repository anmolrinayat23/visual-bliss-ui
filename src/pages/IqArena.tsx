// IQ Arena 2027 landing page, design v2 (client brief "IQ Arena 2027: the new page", 20 Nov 2026).
// The previous version is saved in iq-arena-assets/backup-v1/IqArena.v1.tsx.
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import {
  ArrowRight, Award, Building2, Camera, Check, Gift, GraduationCap, Handshake, Loader2, Milk, Minus, Music, Network,
  NotebookPen, Phone, Plus, Trophy,
} from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/api";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IqArenaBatchSlider from "@/components/iq-arena/IqArenaBatchSlider";
import IqArenaReviews from "@/components/iq-arena/IqArenaReviews";
import { IQ_EVENTS, track } from "@/lib/tracking";
import {
  FAQS, IQ_ARENA, PERKS_V2, PRIZE_FACTS, REGISTER_PATH, ROUND_TABS, TERMS_PATH, TICKER, V2, VIBE_V2,
  formatINR,
} from "@/lib/iqArena";

// ───────────────────────────────────────────── design tokens (brief, page 2)
const C = {
  page: "#FBFBF8",
  navy: "#0F1B4D",
  royal: "#2453E0",
  orange: "#FF6A13",
  yellow: "#FFD43B",
  paper: "#EEE7D8",
};
const G = {
  button: "linear-gradient(90deg, #FF6A13 0%, #FF8A2B 55%, #FFA552 100%)",
  navy: "linear-gradient(135deg, #0F1B4D 0%, #1A2F86 55%, #2453E0 100%)",
  soft: "linear-gradient(135deg, #FFF6EE 0%, #FFFFFF 50%, #EEF3FF 100%)",
  border: "linear-gradient(90deg, #FF6A13 0%, #FFD43B 50%, #7FA0FF 100%)",
};
/** Gradient border on a white or soft card, using a 1.5px transparent border. */
const gradientBorder = (fill = "#FFFFFF"): CSSProperties => ({
  border: "1.5px solid transparent",
  background: `linear-gradient(${fill}, ${fill}) padding-box, ${G.border} border-box`,
});
// Film grain, as a tiny inline SVG.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/** Jagged top and bottom edges for torn cream paper. Deterministic so it looks the same on every load. */
const tornClip = (seed: number, depth = 2.6, steps = 34) => {
  const r = (i: number) => {
    const x = Math.sin(seed * 97.13 + i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    top.push(`${x.toFixed(2)}% ${(r(i) * depth).toFixed(2)}%`);
    bottom.push(`${(100 - x).toFixed(2)}% ${(100 - r(i + 500) * depth).toFixed(2)}%`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
};

// ───────────────────────────────────────────── shared bits

const Grain = ({ opacity = 0.18 }: { opacity?: number }) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 mix-blend-overlay"
    style={{ backgroundImage: GRAIN, opacity }}
  />
);

const Note = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`font-caveat text-2xl font-bold leading-none sm:text-[28px] ${className}`} style={{ color: C.orange }}>
    {children}
  </p>
);

const H2 = ({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) => (
  <h2
    className={`font-anton text-[44px] uppercase leading-[0.92] tracking-[0.005em] sm:text-6xl lg:text-[72px] ${className}`}
    style={{ color: light ? "#FFFFFF" : C.navy }}
  >
    {children}
  </h2>
);

const Lead = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <p className={`mt-3 max-w-xl text-[15px] leading-relaxed sm:text-base ${light ? "text-white/75" : "text-slate-600"}`}>
    {children}
  </p>
);

/** Light streak across a button every 3.6 s (brief, page 3). */
const Shine = ({ delay = 0 }: { delay?: number }) => {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
      style={{ skewX: -14 }}
      initial={{ x: "-160%" }}
      animate={{ x: ["-160%", "420%"] }}
      transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut", delay }}
    />
  );
};

const RegisterButton = ({
  onClick, children, size = "lg", className = "", innerRef, delay = 0,
}: {
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
  size?: "sm" | "lg";
  className?: string;
  innerRef?: React.Ref<HTMLButtonElement>;
  delay?: number;
}) => (
  <button
    ref={innerRef}
    type="button"
    onClick={onClick}
    className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-poppins font-semibold text-white transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 motion-reduce:transition-none ${
      size === "lg" ? "px-7 py-4 text-[15px] sm:text-base" : "px-4 py-2 text-sm"
    } ${className}`}
    style={{ background: G.button, boxShadow: "0 10px 30px -8px rgba(255,106,19,0.65), 0 0 0 1px rgba(255,255,255,0.15) inset" }}
  >
    <Shine delay={delay} />
    <span className="relative inline-flex items-center gap-2">{children}</span>
  </button>
);

/** Short brand-colour confetti burst before going to the registration form (brief, page 3). */
const CONFETTI_COLOURS = [C.orange, C.yellow, C.royal, C.navy, "#FFFFFF"];
const useConfettiRegister = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  // Registration no longer needs a login: every Register button goes straight to the form.
  const go = () => navigate(REGISTER_PATH);
  const onRegister = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    track(IQ_EVENTS.registerClick, {
      button_text: (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80),
      page: "iq-arena",
    });
    if (reduce) return go();
    const r = e.currentTarget.getBoundingClientRect();
    setBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2, id: Date.now() });
    window.setTimeout(go, 600);
  };
  const confetti =
    burst &&
    createPortal(
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
        {Array.from({ length: 22 }, (_, i) => {
          const angle = (i / 22) * Math.PI * 2;
          const dist = 70 + (i % 5) * 22;
          return (
            <motion.span
              key={`${burst.id}-${i}`}
              className="absolute h-2.5 w-1.5 rounded-[2px]"
              style={{ left: burst.x, top: burst.y, background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] }}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 40, rotate: 360 + i * 30, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          );
        })}
      </div>,
      document.body,
    );
  return { onRegister, confetti };
};

/** Clickable banner image (PNG from the client), mobile and desktop versions. */
const RegisterBanner = ({
  banner, onRegister,
}: {
  banner: { desktop: string; mobile: string; ratio: string; alt: string };
  onRegister: (e: MouseEvent<HTMLElement>) => void;
}) => (
  <button
    type="button"
    onClick={onRegister}
    aria-label={banner.alt}
    className="group block w-full overflow-hidden rounded-[22px] shadow-[0_18px_40px_-18px_rgba(15,27,77,0.55)] transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 motion-reduce:transition-none"
  >
    <picture>
      <source media="(min-width: 768px)" srcSet={banner.desktop} />
      <img
        src={banner.mobile}
        alt={banner.alt}
        loading="lazy"
        decoding="async"
        className={`block w-full object-cover ${banner.ratio}`}
      />
    </picture>
  </button>
);

// ───────────────────────────────────────────── 1. HERO

const RING_TEXT = "TOTAL PRIZE POOL • CASH ON THE SPOT • ";
const PrizeStamp = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative grid h-[92px] w-[92px] place-items-center rounded-full border-2 bg-white sm:h-[112px] sm:w-[112px]" style={{ borderColor: C.navy }}>
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        aria-hidden
      >
        <defs>
          <path id="stamp-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fontSize="9.2" fontWeight="700" letterSpacing="1.6" fill={C.navy} fontFamily="Poppins, sans-serif">
          <textPath href="#stamp-ring">{RING_TEXT}</textPath>
        </text>
      </motion.svg>
      <span className="font-anton text-[26px] leading-none sm:text-[32px]" style={{ color: C.navy }}>₹90K</span>
    </div>
  );
};

const HeroDots = () => {
  const reduce = useReducedMotion();
  const dots = [
    { c: "rgba(255,106,19,0.35)", cls: "-left-24 top-10 h-72 w-72", move: { x: [0, 30, 0], y: [0, 20, 0], scale: [1, 1.12, 1] } },
    { c: "rgba(36,83,224,0.28)", cls: "-right-20 top-0 h-80 w-80", move: { x: [0, -24, 0], y: [0, 28, 0], scale: [1, 1.08, 1] } },
    { c: "rgba(255,212,59,0.35)", cls: "bottom-0 left-1/2 h-64 w-64", move: { x: [0, 20, 0], y: [0, -18, 0], scale: [1, 1.15, 1] } },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((d, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-[70px] ${d.cls}`}
          style={{ background: d.c }}
          animate={reduce ? undefined : d.move}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: i * 2 }}
        />
      ))}
    </div>
  );
};

const rise = (reduce: boolean | null, delay: number) =>
  reduce
    ? {}
    : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const } };

// The sculpture image is cut at the shoulders; fade its bottom edge so there's no hard line.
const FADE_BOTTOM: CSSProperties = {
  maskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
};

/** Sculpture peeking in at the hero's right edge (desktop), with slight parallax. Only rendered once the PNG exists. */
const HeroSculpture = ({ src }: { src: string }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]); // moves at about 0.85x scroll speed
  return (
    <motion.div ref={ref} style={reduce ? undefined : { y }} className="pointer-events-none absolute -right-24 -top-40 hidden w-52 lg:block xl:-right-32 xl:w-60">
      <img src={src} alt="" className="w-full" style={FADE_BOTTOM} />
    </motion.div>
  );
};

const Hero = ({
  onRegister, ctaRef,
}: {
  onRegister: (e: MouseEvent<HTMLElement>) => void;
  ctaRef: React.Ref<HTMLDivElement>;
}) => {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden pb-0 pt-[104px] sm:pt-[118px]">
      <HeroDots />
      <div className="container relative mx-auto px-4">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Poster */}
          <motion.div {...rise(reduce, 0)} className="lg:col-span-7">
            {/* Presented by + hosted by: logo box on the left (same width in both rows), text on the right */}
            <div
              className="mb-5 inline-grid max-w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 rounded-xl p-1.5 pr-3 sm:gap-x-3 sm:pr-4"
              style={{ ...gradientBorder(), border: "2px solid transparent", boxShadow: "0 10px 24px -14px rgba(255,106,19,0.5)" }}
            >
              <div className="flex h-9 w-[78px] items-center justify-center gap-1 rounded-lg bg-white ring-1 ring-slate-100 sm:h-10 sm:w-[88px]">
                <img src="/iq-arena-assets/educate-me-logo.webp" alt="Educate Me" className="h-6 w-auto object-contain sm:h-7" />
                <span className="font-anton text-sm leading-none" style={{ color: C.orange }}>×</span>
                <img src="/iq-arena-assets/career-critics-logo.webp" alt="Career Critics" className="h-6 w-auto object-contain sm:h-7" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] sm:text-[10px]" style={{ color: C.orange }}>Presented by</p>
                <p className="text-xs font-bold sm:text-sm" style={{ color: C.navy }}>
                  {IQ_ARENA.organizer} <span className="font-medium text-slate-400">×</span> {IQ_ARENA.collaborationPartner}
                </p>
              </div>
              <div className="col-span-2 my-1.5 h-px bg-slate-200" />
              <div className="flex h-9 w-[78px] items-center justify-center rounded-lg bg-white px-1.5 ring-1 ring-slate-100 sm:h-10 sm:w-[88px]">
                <img src="/iq-arena-assets/sparsh-logo.webp" alt="Sparsh Global Business School" className="max-h-6 w-auto max-w-full object-contain sm:max-h-7" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] sm:text-[10px]" style={{ color: C.orange }}>Hosted by</p>
                <p className="text-xs font-bold sm:text-sm" style={{ color: C.navy }}>Sparsh Global Business School, Noida</p>
              </div>
            </div>
            <div className="relative pr-6 sm:pr-10">
              <div
                className="relative overflow-hidden px-5 pb-8 pt-7 sm:px-9 sm:pb-11 sm:pt-10"
                style={{ background: C.paper, clipPath: tornClip(3), boxShadow: "0 30px 60px -30px rgba(15,27,77,0.45)" }}
              >
                <Grain opacity={0.35} />
                <h1 className="relative font-anton uppercase leading-[0.86]" style={{ color: C.navy }}>
                  <span className="block text-[76px] sm:text-[120px] lg:text-[150px]">IQ Arena</span>
                  <span
                    className="mt-1 inline-block -rotate-2 px-3 text-[44px] leading-[1.15] text-white sm:text-[64px] lg:text-[76px]"
                    style={{ background: C.orange }}
                  >
                    2027
                  </span>
                </h1>
                <p className="relative mt-4 text-[11px] font-bold uppercase tracking-[0.22em] sm:text-sm" style={{ color: C.navy }}>
                  The Ultimate Quiz Championship
                </p>
                <p className="relative mt-2 font-caveat text-[26px] font-bold leading-tight sm:text-[34px]" style={{ color: C.navy }}>
                  Think Big. Play Smart. <span style={{ color: C.orange }}>Own the Future.</span>
                </p>
              </div>
              {/* Date sticky note */}
              <div
                className="absolute -top-3 right-0 rotate-[6deg] px-3 pb-2 pt-4 text-center shadow-[0_10px_20px_-8px_rgba(15,27,77,0.5)] sm:right-2 sm:px-4"
                style={{ background: C.yellow }}
              >
                <span aria-hidden className="absolute left-1/2 top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-red-500 shadow" />
                <p className="font-anton text-[28px] leading-none text-red-600 sm:text-[38px]">23 JAN</p>
                <p className="font-anton text-xl leading-none sm:text-2xl" style={{ color: C.navy }}>2027</p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-wider sm:text-[10px]" style={{ color: C.navy }}>Delhi NCR</p>
              </div>
              {/* Prize stamp */}
              <div className="absolute -bottom-6 right-0 sm:-bottom-8 sm:right-2">
                <PrizeStamp />
              </div>
            </div>
          </motion.div>

          {/* Pitch + register */}
          <motion.div {...rise(reduce, 0.12)} className="relative lg:col-span-5">
            {V2.mascot && <HeroSculpture src={V2.mascot} />}
            <p className="text-[15px] leading-relaxed text-slate-700 sm:text-lg">
              Five rounds, one champion and {formatINR(IQ_ARENA.prizePool)} in cash prizes. An offline quiz championship for
              final-year students and graduates planning a Master's in 2027.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[`Sat, 23 Jan 2027`, IQ_ARENA.venue, "₹90,000 cash prizes"].map((chip) => (
                <li key={chip} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm sm:text-[13px]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: C.orange }} />
                  {chip}
                </li>
              ))}
            </ul>
            <div ref={ctaRef} className="mt-6">
              <RegisterButton onClick={onRegister} className="w-full sm:w-auto">
                Register now · {formatINR(IQ_ARENA.registrationFee)}
                <span className="text-xs font-medium text-white/80">+ {formatINR(IQ_ARENA.platformCharge)} fee</span>
              </RegisterButton>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Ticker */}
      <motion.div {...rise(reduce, 0.24)} className="relative mt-14 sm:mt-16">
        <div className="overflow-hidden py-3 shadow-[0_14px_30px_-14px_rgba(15,27,77,0.6)]" style={{ background: C.navy }}>
          <motion.div
            className="flex w-max gap-8 whitespace-nowrap"
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
          >
            {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="flex items-center gap-8 font-anton text-lg uppercase tracking-wide text-white sm:text-xl">
                {t}
                <span style={{ color: C.orange }}>✦</span>
              </span>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

// ───────────────────────────────────────────── 2. ROUNDS

const Rounds = () => {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const r = ROUND_TABS[active];
  const next = ROUND_TABS[active + 1];
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-5">
        <Note>the line-up</Note>
        <H2>
          5 Rounds.
          <br />1 Champion.
        </H2>
        <Lead>Every round tests a different skill. Only the best move on.</Lead>
        <div role="tablist" aria-label="Rounds" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {ROUND_TABS.map((t, i) => {
            const on = i === active;
            return (
              <button
                key={t.no}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="round-panel"
                onClick={() => setActive(i)}
                className={`flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-left text-[13px] font-semibold transition-colors lg:rounded-2xl lg:py-3 ${
                  on ? "text-white shadow-lg" : "text-slate-700 hover:text-slate-900"
                }`}
                style={on ? { background: C.navy } : gradientBorder()}
              >
                <span className={`grid h-6 w-6 place-items-center rounded-md text-[10px] font-bold ${on ? "bg-white/15" : "bg-slate-100"}`}>
                  R{i + 1}
                </span>
                {t.tab}
              </button>
            );
          })}
        </div>
      </div>
      <div className="lg:col-span-7 lg:pt-6">
        <div id="round-panel" role="tabpanel" className="relative overflow-hidden rounded-[22px] p-6 shadow-[0_20px_40px_-24px_rgba(15,27,77,0.35)] sm:p-8" style={gradientBorder("#FFFDFB")}>
          <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 font-anton text-[150px] leading-none sm:text-[190px]" style={{ color: "rgba(15,27,77,0.05)" }}>
            {r.no}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={r.no}
              initial={reduce ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -14 }}
              transition={{ duration: 0.25 }}
              className="relative"
            >
              <span
                className="inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
                style={r.hot ? { background: "#FFE9DC", color: "#C2410C" } : { background: "#E7EDFF", color: C.royal }}
              >
                {r.tag}
              </span>
              <h3 className="mt-4 font-anton text-4xl uppercase leading-none sm:text-5xl" style={{ color: C.navy }}>{r.title}</h3>
              <p className="mt-1.5 text-sm font-semibold" style={{ color: C.royal }}>{r.sub}</p>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600">{r.text}</p>
              <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
                {next ? (
                  <>
                    <button type="button" onClick={() => setActive(active + 1)} className="font-semibold text-slate-800 hover:underline">
                      Next: {next.title}
                    </button>
                    <span className="text-xs text-slate-400">{next.sub}</span>
                  </>
                ) : (
                  <span className="font-semibold text-slate-800">The final round. One champion takes the cup.</span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

// ───────────────────────────────────────────── 3. PODIUM

const PrizeTag = ({ label, amount, seed }: { label: string; amount: number; seed: number }) => (
  <div className="relative inline-block px-2.5 pb-1.5 pt-2 text-center sm:px-3.5" style={{ background: C.paper, clipPath: tornClip(seed, 7, 12) }}>
    <p className="text-[8px] font-bold uppercase tracking-wider sm:text-[10px]" style={{ color: C.orange }}>{label}</p>
    <p className="font-anton text-lg leading-none sm:text-2xl lg:text-[28px]" style={{ color: C.navy }}>{formatINR(amount)}</p>
  </div>
);

const Podium = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  // Blocks are always visible; they only grow the last bit when the podium comes into view.
  const block = (delay: number) =>
    reduce ? {} : { initial: { scaleY: 0.72 }, animate: seen ? { scaleY: 1 } : { scaleY: 0.72 }, transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const } };
  const steps = [
    { rank: 2, label: "2nd prize", amount: 30000, h: "h-24 sm:h-32", delay: 0.12, bg: "linear-gradient(180deg,#3B5BDB,#2A45B8)" },
    { rank: 1, label: "1st prize + cup", amount: 50000, h: "h-36 sm:h-48", delay: 0, bg: "linear-gradient(180deg,#FFB547,#FF7A1A)" },
    { rank: 3, label: "3rd prize", amount: 10000, h: "h-16 sm:h-24", delay: 0.24, bg: "linear-gradient(180deg,#3653C9,#24399E)" },
  ];
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[26px] px-4 pb-0 pt-7 sm:px-8 sm:pt-9" style={{ background: G.navy }}>
      <Grain opacity={0.16} />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-72 w-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(255,226,170,0.35),transparent_70%)]" />
      {[[8, 18], [18, 62], [30, 30], [72, 22], [84, 58], [92, 34], [60, 12], [44, 70]].map(([l, t], i) => (
        <span key={i} aria-hidden className="absolute h-1.5 w-1.5 rounded-full" style={{ left: `${l}%`, top: `${t}%`, background: CONFETTI_COLOURS[i % 3], opacity: 0.7 }} />
      ))}
      <p className="relative text-center text-[11px] font-bold uppercase tracking-[0.3em] text-white/60">Total prize pool</p>
      <p className="relative text-center font-anton text-[64px] leading-none sm:text-[96px]">
        <span className="bg-gradient-to-b from-white via-[#FFE6B8] to-[#FFB547] bg-clip-text text-transparent">{formatINR(IQ_ARENA.prizePool)}</span>
      </p>
      <div className="relative mx-auto mt-6 grid max-w-lg grid-cols-3 items-end gap-2 sm:gap-3">
        {steps.map((s) => (
          <div key={s.rank} className="flex flex-col items-center">
            <PrizeTag label={s.label} amount={s.amount} seed={s.rank + 10} />
            {s.rank === 1 && <Trophy className="mt-2 h-7 w-7 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)] sm:h-9 sm:w-9" />}
            <motion.div
              {...block(s.delay)}
              className={`mt-2 grid w-full origin-bottom place-items-center rounded-t-xl ${s.h}`}
              style={{ background: s.bg, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)" }}
            >
              <span className="font-anton text-4xl text-white/90 sm:text-6xl">{s.rank}</span>
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────────────────────────────────────────── 4. FREE MERCH

const PERK_ICONS = { cert: Award, goodies: Gift, industry: Building2, network: Network, social: Camera } as const;
const VIBE_ICONS = { founders: Handshake, dj: Music, campus: GraduationCap } as const;

const KitPhoto = () => (
  <div className="relative h-full min-h-[240px] overflow-hidden rounded-[22px] sm:min-h-[300px]" style={{ background: G.navy }}>
    {V2.kitPhoto ? (
      <img src={V2.kitPhoto} alt="IQ Arena participants at Educate Me" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_35%]" />
    ) : (
      <div aria-hidden className="absolute inset-0 grid place-items-center">
        <div className="flex items-end gap-5 opacity-90">
          <Milk className="h-16 w-16 text-white/70 sm:h-20 sm:w-20" strokeWidth={1.4} />
          <NotebookPen className="h-20 w-20 text-white/80 sm:h-24 sm:w-24" strokeWidth={1.4} />
          <Award className="h-16 w-16 text-white/70 sm:h-20 sm:w-20" strokeWidth={1.4} />
        </div>
      </div>
    )}
    <Grain opacity={0.2} />
  </div>
);

// ───────────────────────────────────────────── 5. SQUAD

const Polaroid = ({ src, caption, tilt }: { src?: string; caption: string; tilt: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.figure
      className="relative bg-white p-2.5 pb-3 shadow-[0_16px_30px_-16px_rgba(15,27,77,0.55)]"
      style={{ rotate: tilt }}
      whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
      whileTap={reduce ? undefined : { rotate: 0, y: -6 }}
      transition={{ duration: 0.35 }}
    >
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-amber-200/80" />
      {src ? (
        <img src={src} alt={caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      ) : (
        <div className="grid aspect-[4/3] w-full place-items-center border-2 border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-400">
          Event photo
          <br />
          (from the client)
        </div>
      )}
      <figcaption className="mt-2 font-caveat text-lg font-bold leading-none" style={{ color: C.navy }}>{caption}</figcaption>
    </motion.figure>
  );
};

// ───────────────────────────────────────────── 6. FAQ

const Faq = () => (
  <AccordionPrimitive.Root type="single" collapsible defaultValue="faq-0" className="space-y-3">
    {FAQS.map((f, i) => (
      <AccordionPrimitive.Item
        key={f.q}
        value={`faq-${i}`}
        className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow data-[state=open]:border-transparent data-[state=open]:shadow-[0_0_0_1.5px_#FF6A13,0_14px_30px_-18px_rgba(255,106,19,0.6)]"
      >
        <AccordionPrimitive.Header>
          <AccordionPrimitive.Trigger className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold focus:outline-none focus-visible:bg-orange-50 group-data-[state=open]:bg-[linear-gradient(135deg,#FFF6EE,#FFFFFF_55%,#EEF3FF)]" style={{ color: C.navy }}>
            {f.q}
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-slate-300 text-slate-500 group-data-[state=open]:border-transparent group-data-[state=open]:bg-[#FF6A13] group-data-[state=open]:text-white">
              <Plus className="h-3.5 w-3.5 group-data-[state=open]:hidden" />
              <Minus className="hidden h-3.5 w-3.5 group-data-[state=open]:block" />
            </span>
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
        <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down group-data-[state=open]:bg-[linear-gradient(135deg,#FFF6EE,#FFFFFF_55%,#EEF3FF)]">
          <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600">{f.a}</p>
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    ))}
  </AccordionPrimitive.Root>
);

// ───────────────────────────────────────────── 8. GET IN THE ARENA

const ReminderForm = () => {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = whatsapp.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (name.trim().length < 2) return (setState("error"), setMessage("Please enter your name."));
    if (!/^[6-9]\d{9}$/.test(digits)) return (setState("error"), setMessage("Please enter a valid 10-digit WhatsApp number."));
    setState("sending");
    try {
      const { data } = await api.post("/user/iq-arena/reminder", { name: name.trim(), whatsapp: digits });
      setState("done");
      setMessage(data?.message || "Done! We'll remind you on WhatsApp.");
    } catch (err) {
      setState("error");
      setMessage((isAxiosError(err) && err.response?.data?.message) || "Could not save your reminder. Please try again.");
    }
  };
  if (state === "done") {
    return (
      <p role="status" className="flex items-start gap-2 rounded-2xl bg-white/10 p-4 text-sm text-white">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> {message}
      </p>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <div>
        <p className="font-semibold text-white">Not ready yet?</p>
        <p className="text-sm text-white/70">Get one reminder on WhatsApp before registration closes.</p>
      </div>
      {/* One row only on wide screens; otherwise the two fields share a row and the button goes full width below. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="sr-only" htmlFor="rem-name">Your name</label>
        <input
          id="rem-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" placeholder="Your name"
          className="h-12 rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-white/60 focus:outline-none"
        />
        <label className="sr-only" htmlFor="rem-phone">WhatsApp number</label>
        <input
          id="rem-phone" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="numeric" autoComplete="tel" maxLength={14} placeholder="WhatsApp number"
          className="h-12 rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-white/60 focus:outline-none"
        />
        <button
          type="submit" disabled={state === "sending"}
          className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-6 text-sm font-semibold disabled:opacity-70 sm:col-span-2 xl:col-span-1" style={{ color: C.navy }}
        >
          {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />} Remind me
        </button>
      </div>
      {state === "error" && <p role="alert" className="text-sm text-rose-200">{message}</p>}
    </form>
  );
};

const TicketCard = ({ onRegister, ctaRef }: { onRegister: (e: MouseEvent<HTMLElement>) => void; ctaRef: React.Ref<HTMLButtonElement> }) => (
  <div className="relative rounded-[22px] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-7">
    <div className="flex items-end justify-between gap-4">
      <p className="font-anton text-6xl leading-none" style={{ color: C.navy }}>{formatINR(IQ_ARENA.totalPayable)}</p>
      <p className="text-right text-xs leading-relaxed text-slate-500">
        {formatINR(IQ_ARENA.registrationFee)} entry
        <br />+ {formatINR(IQ_ARENA.platformCharge)} platform fee
      </p>
    </div>
    {/* ticket perforation */}
    <div className="relative -mx-6 my-5 border-t-2 border-dashed border-slate-200 sm:-mx-7">
      <span aria-hidden className="absolute -left-3 -top-3 h-6 w-6 rounded-full" style={{ background: "#16287A" }} />
      <span aria-hidden className="absolute -right-3 -top-3 h-6 w-6 rounded-full" style={{ background: "#1E3AA8" }} />
    </div>
    <ul className="space-y-2.5 text-sm text-slate-700">
      {["All 5 rounds", "₹90,000 prize pool", "Certificate + DJ night"].map((t) => (
        <li key={t} className="flex items-center justify-between">
          {t} <Check className="h-4 w-4 text-emerald-500" />
        </li>
      ))}
    </ul>
    <RegisterButton onClick={onRegister} innerRef={ctaRef} className="mt-6 w-full" delay={0.6}>
      Register now · {formatINR(IQ_ARENA.totalPayable)}
    </RegisterButton>
    <p className="mt-3 text-center text-xs text-slate-500">
      Secure payment via Razorpay. By registering you agree to the{" "}
      <Link to={TERMS_PATH} className="font-semibold underline underline-offset-2" style={{ color: C.navy }}>terms</Link>.
    </p>
  </div>
);

// ───────────────────────────────────────────── page

const NAV = [
  { id: "rounds", label: "Rounds" },
  { id: "prizes", label: "Prizes" },
  { id: "merch", label: "Experience" },
  { id: "faq", label: "FAQ" },
];

const IqArena = () => {
  const reduce = useReducedMotion();
  const { onRegister, confetti } = useConfettiRegister();

  useEffect(() => {
    document.title = "IQ Arena 2027: Quiz Championship | Educate Me";
    const meta = document.querySelector('meta[name="description"]');
    const previous = meta?.getAttribute("content");
    meta?.setAttribute(
      "content",
      `IQ Arena 2027 by Educate Me and Career Critics: 5 rounds, ${formatINR(IQ_ARENA.prizePool)} in cash prizes and a fun-loving experience for every participant. 23 January 2027 at Sparsh Global Business School, Noida. Register for ${formatINR(IQ_ARENA.registrationFee)}.`,
    );
    return () => { if (meta && previous) meta.setAttribute("content", previous); };
  }, []);

  // Sticky bar (phones): appears once the hero button has scrolled away, hides at the final card and footer.
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const heroVisible = useInView(heroCtaRef, { initial: true });
  const finalVisible = useInView(finalRef);
  const footerVisible = useInView(footerRef);
  const showSticky = !heroVisible && !finalVisible && !footerVisible;
  const ticketCtaRef = useRef<HTMLButtonElement>(null);

  const squad = V2.squadPhotos.length
    ? V2.squadPhotos
    : import.meta.env.DEV
      ? [{ src: "", caption: "the squad is ready" }, { src: "", caption: "game faces on" }, { src: "", caption: "are you?" }]
      : [];

  return (
    <div className="min-h-screen overflow-x-clip font-poppins text-slate-900" style={{ background: C.page }}>
      <Header />

      {/* In-page nav (laptop and up). Phones use the sticky bar at the bottom instead. */}
      <div className="sticky top-[89px] z-40 hidden border-b border-slate-200/70 bg-white/85 backdrop-blur lg:block">
        <div className="container mx-auto flex items-center justify-between px-4 py-2.5">
          <p className="font-anton text-lg uppercase tracking-wide" style={{ color: C.navy }}>
            IQ Arena <span style={{ color: C.orange }}>2027</span>
          </p>
          <nav className="flex items-center gap-7 text-sm font-medium text-slate-600">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="hover:text-slate-900">{n.label}</a>
            ))}
            <RegisterButton onClick={onRegister} size="sm" delay={1.4}>
              Register · {formatINR(IQ_ARENA.registrationFee)}
            </RegisterButton>
          </nav>
        </div>
      </div>

      <main>
        <Hero onRegister={onRegister} ctaRef={heroCtaRef} />

        {/* 2. Rounds, then the Free Merch band */}
        <section id="rounds" className="scroll-mt-40 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <Rounds />
            <div className="mt-10">
              <RegisterBanner banner={V2.banners.freeMerch} onRegister={onRegister} />
            </div>
          </div>
        </section>

        {/* 3. Prize podium */}
        <section id="prizes" className="scroll-mt-40 py-10 sm:py-14">
          <div className="container mx-auto px-4">
            <Note>cash on the spot!</Note>
            <H2>
              Win big.
              <br />
              Win on stage.
            </H2>
            <Lead>{formatINR(IQ_ARENA.prizePool)} in cash prizes, medals, mementos and the EM-IQ Arena Cup.</Lead>
            <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-8"><Podium /></div>
              <ul className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1 lg:content-center">
                {PRIZE_FACTS.map((f) => (
                  <li key={f.key} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-[13px] font-semibold leading-snug transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none sm:text-sm" style={{ color: C.navy }}>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold text-white" style={{ background: G.button }}>{f.badge}</span>
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3b. 2026 batch: real students at top institutes, drag-to-scroll trust strip */}
        <IqArenaBatchSlider />

        {/* 4. Fun for every participant */}
        <section id="merch" className="scroll-mt-40 py-10 sm:py-14">
          <div className="container mx-auto px-4">
            <Note>everyone wins something</Note>
            <H2>
              Fun for
              <br />
              every participant
            </H2>
            <Lead>Show up, play, and walk out with the fun-loving experience. No ranking needed.</Lead>
            <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-7"><KitPhoto /></div>
              <ul className="grid grid-cols-2 gap-3 lg:col-span-5">
                {PERKS_V2.map((k, i) => {
                  const Icon = PERK_ICONS[k.key as keyof typeof PERK_ICONS];
                  return (
                    <li key={k.key} className={`rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none ${i === PERKS_V2.length - 1 ? "col-span-2" : ""}`} style={gradientBorder("#FFFAF5")}>
                      <Icon className="h-6 w-6" style={{ color: C.orange }} />
                      <p className="mt-3 text-sm font-bold" style={{ color: C.navy }}>{k.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{k.text}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* 4b. More than a competition: the best 3 cards from the old after-party section */}
        <section className="py-10 sm:py-14">
          <div className="container mx-auto px-4">
            <div className="relative overflow-hidden rounded-[28px] px-5 py-10 sm:px-10 sm:py-14" style={{ background: G.navy }}>
              <Grain opacity={0.18} />
              <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-[80px]" style={{ background: C.orange }} />
              <div className="relative">
                <Note>after the rounds</Note>
                <H2 light>
                  More than a competition.
                  <br />
                  <span style={{ color: C.yellow }}>It's a whole vibe!</span>
                </H2>
                <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {VIBE_V2.map((v, i) => {
                    const Icon = VIBE_ICONS[v.key as keyof typeof VIBE_ICONS];
                    return (
                      <li key={v.key} className={`rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/15 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none ${i === 2 ? "md:col-span-2 lg:col-span-1" : ""}`}>
                        <span className="grid h-11 w-11 place-items-center rounded-xl shadow-lg" style={{ background: G.button }}>
                          <Icon className="h-5 w-5 text-white" />
                        </span>
                        <p className="mt-4 font-anton text-2xl uppercase leading-none tracking-wide text-white">{v.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-white/75">{v.text}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>
        {/* 5. The squad, then the Seats band */}
        <section className="py-10 sm:py-14">
          <div className="container mx-auto px-4">
            <RegisterBanner banner={V2.banners.nextChampion} onRegister={onRegister} />
            {squad.length > 0 && (
              <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-5 px-2 sm:grid-cols-3 sm:gap-8">
                {squad.map((p, i) => (
                  <div key={p.caption} className={i === 2 ? "col-span-2 mx-auto w-1/2 sm:col-span-1 sm:w-auto" : ""}>
                    <Polaroid src={p.src || undefined} caption={p.caption} tilt={[-4, 3, -2][i % 3]} />
                  </div>
                ))}
              </div>
            )}
            <div className="mt-10">
              <RegisterBanner banner={V2.banners.seats} onRegister={onRegister} />
            </div>
          </div>
        </section>

        {/* 6. Questions */}
        <section id="faq" className="scroll-mt-40 py-10 sm:py-14">
          <div className="container mx-auto grid grid-cols-1 gap-7 px-4 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <Note>quick answers</Note>
              <H2>Questions</H2>
              <p className="mt-3 text-[15px] text-slate-600">
                Anything else? Call{" "}
                <a href={`tel:+91${IQ_ARENA.contactPhone}`} className="inline-flex items-center gap-1 font-semibold underline underline-offset-2" style={{ color: C.navy }}>
                  <Phone className="h-3.5 w-3.5" /> 79741 63158
                </a>
                .
              </p>
            </div>
            <div className="lg:col-span-8"><Faq /></div>
          </div>
        </section>

        {/* 7. Google reviews of Educate Me (same data as the homepage) */}
        <IqArenaReviews />
        {/* 8. Get in the Arena */}
        <section id="register" ref={finalRef} className="scroll-mt-40 pb-16 pt-6 sm:pb-24">
          <div className="container mx-auto px-4">
            <div className="relative overflow-hidden rounded-[28px] p-6 sm:p-10" style={{ background: G.navy }}>
              <Grain opacity={0.18} />
              <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#FF6A13]/35 blur-[90px]" />
              {V2.mascot && (
                <img
                  src={V2.mascot} alt="" aria-hidden loading="lazy"
                  className="pointer-events-none absolute -bottom-4 -left-10 w-64 opacity-20 mix-blend-luminosity sm:w-80 lg:left-[30%] lg:w-96"
                  style={FADE_BOTTOM}
                />
              )}
              <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
                <div className="min-w-0">
                  <Note className="!text-[#FFD43B]">your seat is waiting</Note>
                  <H2 light>
                    Get in the
                    <br />
                    Arena
                  </H2>
                  <Lead light>
                    {IQ_ARENA.eventDay}, {IQ_ARENA.eventDateLabel} at {IQ_ARENA.venue}. Confirmation by email as soon as you pay.
                  </Lead>
                  <div className="mt-8 hidden lg:block"><ReminderForm /></div>
                </div>
                <TicketCard onRegister={onRegister} ctaRef={ticketCtaRef} />
                <div className="lg:hidden"><ReminderForm /></div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div ref={footerRef}>
        <Footer />
      </div>

      {/* Sticky Register bar, phones only */}
      <AnimatePresence>
        {showSticky && (
          <motion.div
            key="sticky"
            initial={reduce ? { opacity: 0 } : { y: "120%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "120%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-2xl px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_16px_40px_-12px_rgba(15,27,77,0.7)] lg:hidden"
            style={{ background: "#141A33" }}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{formatINR(IQ_ARENA.registrationFee)} · ₹90K in prizes</p>
              <p className="truncate text-[11px] text-white/60">
                {V2.closingDateLabel ? `Closes ${V2.closingDateLabel}` : "23 Jan 2027 · Sparsh, Noida"}
              </p>
            </div>
            <RegisterButton onClick={onRegister} size="sm" delay={0.3}>
              Register <ArrowRight className="h-4 w-4" />
            </RegisterButton>
          </motion.div>
        )}
      </AnimatePresence>

      {confetti}
    </div>
  );
};

export default IqArena;
