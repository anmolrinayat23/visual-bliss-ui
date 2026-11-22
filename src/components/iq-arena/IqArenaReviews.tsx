// Google reviews of Educate Me, in the IQ Arena v2 poster style:
// a navy block, one big featured review on torn paper, and two rows of review notes
// sliding in opposite directions. Same data as the homepage (src/data/googleReviews.ts).
import { useState } from "react";
import { Quote, Star } from "lucide-react";
import { googleReviews, type GoogleReview } from "@/data/googleReviews";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { C, G, Grain, Note, tornClip } from "@/components/iq-arena/v2Theme";

/** Short, complete and personal: reads well in big handwriting. */
const FEATURED_ID = "ashutosh-rastogi";

const featured = googleReviews.find((r) => r.id === FEATURED_ID) ?? googleReviews[0];
const rest = googleReviews.filter((r) => r.id !== featured.id);
const ROWS = [rest.filter((_, i) => i % 2 === 0), rest.filter((_, i) => i % 2 === 1)];

// Google names are often all lower or upper case; show them in title case.
const displayName = (name: string) =>
  name.trim().split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
const fullText = (r: GoogleReview) => r.fullText ?? `${r.text}${r.isExcerpt ? "…" : ""}`;

const Stars = ({ rating, size = 14, color = C.orange }: { rating: number; size?: number; color?: string }) => (
  <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} aria-hidden style={{ width: size, height: size, color: i < rating ? color : "#94A3B8", fill: i < rating ? color : "transparent" }} />
    ))}
  </span>
);

const NOTE_FILLS = ["#FFFFFF", C.paper, "#FFF4D6"];
const NOTE_TILTS = [-1.6, 1.2, -0.6, 1.8, -1.2];

const ReviewNote = ({ review, index, onOpen, hidden }: { review: GoogleReview; index: number; onOpen: (r: GoogleReview) => void; hidden?: boolean }) => (
  <li className="w-[270px] shrink-0 px-2.5 py-4 sm:w-[300px]" aria-hidden={hidden || undefined}>
    <button
      type="button"
      tabIndex={hidden ? -1 : 0}
      onClick={() => onOpen(review)}
      aria-label={`Read ${displayName(review.name)}'s review`}
      className="group relative block h-full w-full rounded-md p-5 text-left shadow-[0_16px_30px_-18px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 motion-reduce:transition-none"
      style={{ background: NOTE_FILLS[index % NOTE_FILLS.length], transform: `rotate(${NOTE_TILTS[index % NOTE_TILTS.length]}deg)` }}
    >
      {/* tape */}
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] rounded-sm bg-white/70 shadow-sm ring-1 ring-black/5" />
      <Stars rating={review.rating} />
      <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-700">{review.text}</p>
      <p className="mt-4 font-caveat text-xl font-bold leading-none" style={{ color: C.navy }}>— {displayName(review.name)}</p>
      <span className="mt-2 inline-block text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" style={{ color: C.orange }}>
        Read full review →
      </span>
    </button>
  </li>
);

/** One sliding row. The list is repeated once so the loop has no gap; the copy is hidden from screen readers. */
const ReviewRow = ({ reviews, reverse, onOpen }: { reviews: GoogleReview[]; reverse?: boolean; onOpen: (r: GoogleReview) => void }) => (
  <div className="overflow-hidden motion-reduce:overflow-x-auto">
    <ul
      className={`flex w-max animate-iq-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none ${reverse ? "[animation-direction:reverse]" : ""}`}
    >
      {reviews.map((r, i) => <ReviewNote key={r.id} review={r} index={i + (reverse ? 1 : 0)} onOpen={onOpen} />)}
      {reviews.map((r, i) => <ReviewNote key={`${r.id}-copy`} review={r} index={i + (reverse ? 1 : 0)} onOpen={onOpen} hidden />)}
    </ul>
  </div>
);

const IqArenaReviews = () => {
  const [open, setOpen] = useState<GoogleReview | null>(null);

  return (
    <section className="py-10 sm:py-14" aria-labelledby="iq-reviews-title">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-[28px] py-10 sm:py-14" style={{ background: G.navy }}>
          <Grain opacity={0.18} />
          <span aria-hidden className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full opacity-30 blur-[90px]" style={{ background: C.orange }} />
          <span aria-hidden className="pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full opacity-25 blur-[90px]" style={{ background: C.yellow }} />

          {/* Heading + featured review */}
          <div className="relative grid grid-cols-1 items-center gap-8 px-5 sm:px-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <Note>real students, real words</Note>
              <h2
                id="iq-reviews-title"
                className="font-anton text-[44px] uppercase leading-[0.92] tracking-[0.005em] text-white sm:text-6xl lg:text-[68px]"
              >
                Don't take
                <br />
                our word <span style={{ color: C.yellow }}>for it.</span>
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75">
                What students and parents say about Educate Me, the team behind IQ Arena, on Google.
              </p>
              <div className="mt-5 inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/15">
                <Stars rating={5} size={16} color={C.yellow} />
                <span className="text-sm font-semibold text-white">Google reviews</span>
              </div>
            </div>

            <figure className="relative lg:col-span-7">
              <div
                className="relative px-6 pb-9 pt-10 sm:px-10 sm:pb-12 sm:pt-12"
                style={{ background: C.paper, clipPath: tornClip(7), transform: "rotate(-1.2deg)", boxShadow: "0 30px 60px -30px rgba(0,0,0,0.6)" }}
              >
                <Quote aria-hidden className="absolute right-6 top-6 h-14 w-14 rotate-180 sm:h-20 sm:w-20" style={{ color: C.orange, opacity: 0.2 }} />
                <Stars rating={featured.rating} size={18} />
                <blockquote className="mt-4 font-caveat text-[28px] font-bold leading-[1.15] sm:text-[38px]" style={{ color: C.navy }}>
                  “{fullText(featured)}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="h-0.5 w-8" style={{ background: C.orange }} />
                  <span className="text-sm font-bold uppercase tracking-[0.18em]" style={{ color: C.navy }}>{displayName(featured.name)}</span>
                </figcaption>
              </div>
              <span
                aria-hidden
                className="absolute -left-2 -top-3 rotate-[-8deg] rounded px-3 py-1 font-anton text-lg uppercase tracking-wide shadow-lg sm:text-xl"
                style={{ background: C.yellow, color: C.navy }}
              >
                From Google
              </span>
            </figure>
          </div>

          {/* Sliding review notes */}
          <div className="relative mt-10 space-y-2">
            <ReviewRow reviews={ROWS[0]} onOpen={setOpen} />
            <ReviewRow reviews={ROWS[1]} reverse onOpen={setOpen} />
          </div>
          <p className="relative mt-3 text-center text-xs text-white/55">Tap a review to read it in full</p>
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto rounded-[22px] border-0 p-0 [&>button]:text-white [&>button]:opacity-90 [&>button:hover]:opacity-100">
          {open && (
            <>
              <div className="relative overflow-hidden px-6 pb-5 pt-6 text-white" style={{ background: G.navy }}>
                <Grain opacity={0.2} />
                <DialogHeader className="relative text-left">
                  <Stars rating={open.rating} color={C.yellow} />
                  <DialogTitle className="mt-3 font-anton text-3xl uppercase leading-none tracking-wide text-white">
                    {displayName(open.name)}
                  </DialogTitle>
                  <DialogDescription className="text-white/70">{open.perspective ?? "Google review"}</DialogDescription>
                </DialogHeader>
              </div>
              <div className="whitespace-pre-line px-6 py-5 text-[15px] leading-relaxed text-slate-700">{fullText(open)}</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default IqArenaReviews;
