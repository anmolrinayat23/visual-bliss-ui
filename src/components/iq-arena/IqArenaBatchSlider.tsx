// 2026 batch trust strip: a motion-driven drag gallery of real students placed at top institutes,
// in the IQ Arena v2 poster style. It drifts on its own (autoplay), can be dragged with real
// momentum, and pauses while the visitor is interacting with it. Photos are in
// frontend/public/iq-arena-assets/batch-2026 (originals in the project's Dragger/ folder,
// data in src/lib/iqArena.ts: BATCH_2026).
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import { BATCH_2026 } from "@/lib/iqArena";
import { C, G, Grain, Note, gradientBorder } from "@/components/iq-arena/v2Theme";

const PHOTO_BASE = "/iq-arena-assets/batch-2026";
const CARD_TILTS = [-1.4, 1.1, -0.7, 1.5, -1.1, 0.8];
// Card width + its horizontal padding (px-1.5 = 12px each side), so autoplay speed and the
// arrow-button "scroll by one card" step line up with the actual layout. sm: breakpoint widens
// the card from 168px to 192px; the wider value only matters for the arrow-button step below.
const CARD_STEP = 192 + 12;

const BatchCard = ({ student, index }: { student: (typeof BATCH_2026)[number]; index: number }) => (
  <li className="w-[168px] shrink-0 select-none px-1.5 sm:w-[192px]">
    <figure
      className="group relative overflow-hidden rounded-[18px] bg-white p-1.5 shadow-[0_14px_28px_-16px_rgba(15,27,77,0.5)] transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-0"
      style={{ transform: `rotate(${CARD_TILTS[index % CARD_TILTS.length]}deg)` }}
    >
      <div className="relative overflow-hidden rounded-[13px]" style={{ background: G.navy }}>
        <img
          src={`${PHOTO_BASE}/${student.slug}.webp`}
          alt={`${student.name}, placed at ${student.institute}`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-2.5 pb-2.5 pt-8">
          <p className="truncate font-anton text-[15px] uppercase leading-none tracking-wide text-white">{student.name}</p>
          <p className="mt-1 flex items-center gap-1 truncate text-[11px] font-semibold leading-tight" style={{ color: C.yellow }}>
            <GraduationCap className="h-3 w-3 shrink-0" />
            <span className="truncate">{student.institute}</span>
          </p>
        </div>
      </div>
    </figure>
  </li>
);

// The strip is duplicated once so the autoplay loop has no gap. The screen-reader copy is hidden.
const Cards = ({ hidden }: { hidden?: boolean }) => (
  <>
    {BATCH_2026.map((student, i) => (
      <BatchCard key={hidden ? `${student.slug}-copy` : student.slug} student={student} index={i} />
    ))}
  </>
);

const IqArenaBatchSlider = () => {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const x = useMotionValue(0);
  const [bounds, setBounds] = useState({ half: 0, max: 0 });
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Measure one copy's width, so the drag range and the autoplay loop both know where "one
  // full lap" ends. Re-measures on resize, since the card width changes at the sm: breakpoint.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const half = track.scrollWidth / 2; // two copies of the same list live inside the track
      setBounds({ half, max: Math.max(0, half - track.parentElement!.clientWidth) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    if (track.parentElement) ro.observe(track.parentElement);
    return () => ro.disconnect();
  }, []);

  // Autoplay: drift left at a steady, legible pace. Wraps seamlessly from the second copy back
  // to the first, so it can run forever without a jump. Off entirely for reduced motion.
  useEffect(() => {
    if (reduce || !bounds.half || paused || dragging) return;
    const PIXELS_PER_SECOND = 32;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      let next = x.get() - PIXELS_PER_SECOND * dt;
      if (next <= -bounds.half) next += bounds.half; // wrapped a full lap; jump back, same visual spot
      x.set(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, bounds.half, paused, dragging, x]);

  // Keep the drag position inside [-half*2, 0] while dragging, then snap it back into the
  // first copy's range once released, so the loop keeps working after a drag.
  const normalizeAfterDrag = () => {
    if (!bounds.half) return;
    let v = x.get();
    while (v <= -bounds.half) v += bounds.half;
    while (v > 0) v -= bounds.half;
    x.set(v);
  };

  const nudge = (dir: 1 | -1) => {
    setPaused(true);
    const target = x.get() - dir * CARD_STEP;
    animate(x, target, { type: "spring", stiffness: 260, damping: 32 }).then(() => {
      normalizeAfterDrag();
      setPaused(false);
    });
  };

  return (
    <section className="py-10 sm:py-14" aria-labelledby="iq-batch-title">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Note>2026 batch</Note>
            <h2
              id="iq-batch-title"
              className="font-anton text-[36px] uppercase leading-[0.95] tracking-[0.005em] sm:text-5xl lg:text-[56px]"
              style={{ color: C.navy }}
            >
              Dreams achieved.
              <br />
              <span style={{ color: C.orange }}>Top institutes.</span> Pan-India success.
            </h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => nudge(dir)}
                aria-label={dir === -1 ? "Scroll left" : "Scroll right"}
                className="grid h-11 w-11 place-items-center rounded-full text-white shadow-lg transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
                style={{ background: dir === -1 ? C.navy : G.button }}
              >
                {dir === -1 ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-7">
          <div
            className="relative overflow-hidden rounded-[22px] py-6"
            style={gradientBorder("#FFFDFB")}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <Grain opacity={0.04} />
            {/* Fades so the drift looks endless, not like it's sliding off a hard edge. */}
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#FFFDFB] to-transparent sm:w-16" />
            <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#FFFDFB] to-transparent sm:w-16" />
            <motion.ul
              ref={trackRef}
              role="list"
              aria-label="Students placed in the 2026 batch"
              drag={reduce ? false : "x"}
              dragDirectionLock
              dragConstraints={{ left: -bounds.half * 2, right: 0 }}
              dragElastic={0.06}
              dragMomentum
              dragTransition={{ power: 0.35, timeConstant: 260, bounceStiffness: 220, bounceDamping: 24 }}
              onDragStart={() => { setDragging(true); setPaused(true); }}
              onDragEnd={() => {
                setDragging(false);
                window.setTimeout(normalizeAfterDrag, 500); // let inertia finish before re-anchoring
                window.setTimeout(() => setPaused(false), 900);
              }}
              style={{ x: reduce ? 0 : x }}
              className="flex touch-pan-y cursor-grab gap-0 px-4 pb-1 active:cursor-grabbing motion-reduce:flex-wrap motion-reduce:overflow-x-auto"
            >
              <Cards />
              {!reduce && <Cards hidden />}
            </motion.ul>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400 sm:hidden">← Drag to see more students →</p>
        </div>
      </div>
    </section>
  );
};

export default IqArenaBatchSlider;
