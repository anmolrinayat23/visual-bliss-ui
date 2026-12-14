import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import {
  ArrowLeft, BookOpen, Building2, CalendarDays, Check, CheckCircle, Clock, CreditCard, FileText,
  GraduationCap, Home, Loader2, Lock, Mail, MapPin, ShieldCheck, Sparkles, Target, Ticket, Trophy, User,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import api from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Countdown, IqArenaTerms } from "@/components/iq-arena/ArenaShared";
import { C, G, Grain, Note, gradientBorder } from "@/components/iq-arena/v2Theme";
import {
  COLLEGE_YEAR_OPTIONS, ENTRANCE_EXAM_OPTIONS, GENDER_OPTIONS, GRADUATION_YEAR_OPTIONS,
  INDIAN_STATES, IQ_ARENA, MASTERS_AIM_OPTIONS, formatINR,
} from "@/lib/iqArena";
import { IQ_EVENTS, track, trackForm, trackPurchaseOnce } from "@/lib/tracking";

declare global {
  interface Window {
    // Must match the existing global declaration in EmMat.tsx (interface merging requires identical types).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

interface CreateOrderResponse {
  key: string;
  payableAmount: number;
  order: { id: string; amount: number; currency: string };
  prefill: { name: string; email: string; contact: string };
}

interface RazorpayFailure {
  error?: { description?: string };
}

type Stage = "loading" | "form" | "processing" | "verifying" | "unverified" | "success";

interface FormState {
  name: string;
  email: string;
  mobile: string;
  gender: string;
  city: string;
  state: string;
  collegeYear: string;
  graduationYear: string;
  graduationStream: string;
  cgpa10: string;
  cgpa12: string;
  mastersAim: string;
  mastersAimOther: string;
  entranceExam: string;
  entranceExamOther: string;
  offlineEventAccepted: boolean;
  termsAccepted: boolean;
}

interface Registration extends Partial<Omit<FormState, "graduationYear" | "cgpa10" | "cgpa12">> {
  _id: string;
  registrationNumber?: string;
  paymentStatus: "pending" | "completed" | "failed";
  graduationYear?: number;
  cgpa10?: number;
  cgpa12?: number;
  registrationFee?: number;
  platformCharge?: number;
  amountPaid?: number;
  paymentId?: string;
  paidAt?: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = {
  name: "", email: "", mobile: "", gender: "", city: "", state: "",
  collegeYear: "", graduationYear: "", graduationStream: "", cgpa10: "", cgpa12: "",
  mastersAim: "", mastersAimOther: "", entranceExam: "", entranceExamOther: "",
  offlineEventAccepted: false, termsAccepted: false,
};

// Readable names for the form-progress events (field names only, never the values).
const FIELD_LABELS: Record<keyof FormState, string> = {
  name: "Full name", email: "Email", mobile: "Mobile", gender: "Gender", city: "City", state: "State",
  collegeYear: "College year", graduationYear: "Graduation year", graduationStream: "Graduation stream",
  cgpa10: "10th CGPA", cgpa12: "12th CGPA", mastersAim: "Master's aim", mastersAimOther: "Master's aim (other)",
  entranceExam: "Entrance exam", entranceExamOther: "Entrance exam (other)",
  offlineEventAccepted: "Offline event checkbox", termsAccepted: "Terms checkbox",
};
const FIELD_SECTION: Partial<Record<keyof FormState, number>> = {
  collegeYear: 2, graduationYear: 2, graduationStream: 2, cgpa10: 2, cgpa12: 2,
  mastersAim: 3, mastersAimOther: 3, entranceExam: 3, entranceExamOther: 3,
  offlineEventAccepted: 4, termsAccepted: 4,
};
const isFilled = (v: unknown) => (typeof v === "boolean" ? v : String(v ?? "").trim() !== "");

const FIELD_ORDER: (keyof FormState)[] = [
  "name", "email", "mobile", "gender", "city", "state",
  "collegeYear", "graduationYear", "graduationStream", "cgpa10", "cgpa12",
  "mastersAim", "mastersAimOther", "entranceExam", "entranceExamOther",
  "offlineEventAccepted", "termsAccepted",
];

// Registration works without a login. If the student is logged in, send the token so the
// registration is linked to their account and their details are pre-filled.
const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token && token !== "null" && token !== "undefined"
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};
};

// The registration this browser tab created, plus the secret key that lets a guest pay for it
// and check its status. Kept in sessionStorage so a page refresh after paying still finds it.
interface Checkout {
  registrationId: string;
  clientKey?: string;
}
const CHECKOUT_KEY = "iq_arena_checkout";
const loadCheckout = (): Checkout | null => {
  try {
    const c = JSON.parse(sessionStorage.getItem(CHECKOUT_KEY) || "null");
    return c?.registrationId ? c : null;
  } catch {
    return null;
  }
};
const saveCheckout = (c: Checkout) => {
  try {
    sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const isValidCgpa = (v: string) => v.trim() !== "" && !isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 10;

const validate = (f: FormState): Errors => {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please enter your full name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address";
  if (!/^[6-9]\d{9}$/.test(f.mobile)) e.mobile = "Enter a valid 10-digit mobile number";
  if (!f.gender) e.gender = "Please select your gender";
  if (!f.city.trim()) e.city = "Please enter your city";
  if (!f.state) e.state = "Please select your state";
  if (!f.collegeYear) e.collegeYear = "Please select your college year";
  if (!f.graduationYear) e.graduationYear = "Please select your graduation year";
  if (!f.graduationStream.trim()) e.graduationStream = "Please enter your graduation stream";
  if (!isValidCgpa(f.cgpa10)) e.cgpa10 = "Enter a CGPA between 0 and 10";
  if (!isValidCgpa(f.cgpa12)) e.cgpa12 = "Enter a CGPA between 0 and 10";
  if (!f.mastersAim) e.mastersAim = "Please select the Master's degree you are aiming for";
  if (f.mastersAim === "Other" && !f.mastersAimOther.trim()) e.mastersAimOther = "Please specify your Master's aim";
  if (!f.entranceExam) e.entranceExam = "Please select your entrance exam";
  if (f.entranceExam === "Other" && !f.entranceExamOther.trim()) e.entranceExamOther = "Please specify the entrance exam";
  if (!f.offlineEventAccepted) e.offlineEventAccepted = "Please confirm that this is an offline event";
  if (!f.termsAccepted) e.termsAccepted = "Please accept the Terms & Conditions";
  return e;
};

const formFromRegistration = (r: Registration, base: FormState): FormState => ({
  ...base,
  name: r.name || base.name,
  email: r.email || base.email,
  mobile: r.mobile || base.mobile,
  gender: r.gender || "",
  city: r.city || "",
  state: r.state || "",
  collegeYear: r.collegeYear || "",
  graduationYear: r.graduationYear ? String(r.graduationYear) : "",
  graduationStream: r.graduationStream || "",
  cgpa10: r.cgpa10 !== undefined ? String(r.cgpa10) : "",
  cgpa12: r.cgpa12 !== undefined ? String(r.cgpa12) : "",
  mastersAim: r.mastersAim || "",
  mastersAimOther: r.mastersAimOther || "",
  entranceExam: r.entranceExam || "",
  entranceExamOther: r.entranceExamOther || "",
  offlineEventAccepted: false,
  termsAccepted: false,
});

// ─────────────────────────────────────────── small UI building blocks (design v2, light)

const inputClass =
  "h-12 rounded-xl border-slate-200 bg-white text-[15px] text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:border-[#FF6A13] focus-visible:ring-2 focus-visible:ring-[#FF6A13]/25 focus-visible:ring-offset-0";

const selectTriggerClass =
  "h-12 rounded-xl border-slate-200 bg-white text-[15px] text-slate-900 shadow-sm data-[placeholder]:text-slate-400 focus:border-[#FF6A13] focus:ring-2 focus:ring-[#FF6A13]/25 focus:ring-offset-0";

const selectContentClass = "max-h-72 rounded-xl border-slate-200 bg-white text-slate-900";
const selectItemClass = "rounded-lg focus:bg-orange-50 focus:text-[#0F1B4D]";

const FormSection = ({
  step, title, subtitle, icon: Icon, children,
}: { step: number; title: string; subtitle: string; icon: typeof User; children: ReactNode }) => (
  <motion.section
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: step * 0.08, ease: "easeOut" }}
    className="rounded-[22px] p-6 shadow-[0_20px_40px_-28px_rgba(15,27,77,0.45)] sm:p-8"
    style={gradientBorder()}
  >
    <div className="mb-7 flex items-center gap-4">
      <div className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ background: G.navy }}>
        <Grain opacity={0.2} />
        <Icon className="relative h-6 w-6 text-white" />
        <span
          className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full font-anton text-xs text-[#0F1B4D] ring-2 ring-white"
          style={{ background: C.yellow }}
        >
          {step}
        </span>
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: C.orange }}>Step {step} of 4</p>
        <h2 className="font-anton text-[26px] uppercase leading-none sm:text-[30px]" style={{ color: C.navy }}>{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
    {children}
  </motion.section>
);

const Field = ({
  id, label, error, hint, children, className = "",
}: { id: keyof FormState; label: string; error?: string; hint?: string; children: ReactNode; className?: string }) => (
  <div id={`field-${id}`} className={`scroll-mt-32 ${className}`}>
    <label htmlFor={id} className="mb-2 block text-sm font-semibold" style={{ color: C.navy }}>
      {label} <span style={{ color: C.orange }}>*</span>
    </label>
    {children}
    {error ? (
      <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
    ) : hint ? (
      <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
    ) : null}
  </div>
);

const ChipGroup = ({
  options, value, onChange, cols = "grid-cols-2 sm:grid-cols-3", invalid,
}: { options: readonly string[]; value: string; onChange: (v: string) => void; cols?: string; invalid?: boolean }) => (
  <div role="radiogroup" className={`grid gap-2.5 ${cols}`}>
    {options.map((opt) => {
      const active = value === opt;
      return (
        <button
          key={opt}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(opt)}
          className={`relative flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A13]/40 ${
            active
              ? "border-transparent text-white shadow-[0_10px_22px_-12px_rgba(15,27,77,0.8)]"
              : `bg-white text-slate-700 hover:-translate-y-0.5 hover:border-[#FF6A13]/60 hover:text-[#0F1B4D] ${
                  invalid ? "border-rose-400" : "border-slate-200"
                }`
          }`}
          style={active ? { background: C.navy } : undefined}
        >
          {active && <Check className="h-4 w-4 shrink-0" style={{ color: C.yellow }} />}
          {opt}
        </button>
      );
    })}
  </div>
);

const Stepper = ({ current }: { current: number }) => {
  const steps = [
    { label: "Your details", icon: User },
    { label: "Secure payment", icon: CreditCard },
    { label: "Confirmed", icon: Ticket },
  ];
  return (
    <ol className="mx-auto flex max-w-xl items-center justify-between">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`grid h-11 w-11 place-items-center rounded-full transition-all ${
                  done || active ? "text-white" : "border-2 border-slate-200 bg-white text-slate-400"
                }`}
                style={
                  done
                    ? { background: C.navy }
                    : active
                      ? { background: G.button, boxShadow: "0 8px 22px -6px rgba(255,106,19,0.7)" }
                      : undefined
                }
              >
                {done ? <Check className="h-5 w-5" style={{ color: C.yellow }} /> : <s.icon className="h-5 w-5" />}
              </div>
              <span className={`text-xs font-semibold ${active || done ? "text-[#0F1B4D]" : "text-slate-400"}`}>{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className="mx-2 mb-6 h-1 flex-1 rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: done ? "100%" : "0%", background: G.button }}
                />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
};

/** Big Anton page heading with one word on an orange tilted strip, like "2027" on the landing page. */
const PageTitle = ({ before, highlight, after = "" }: { before: string; highlight: string; after?: string }) => (
  <h1 className="font-anton text-[44px] uppercase leading-[0.95] sm:text-6xl lg:text-[72px]" style={{ color: C.navy }}>
    {before}{" "}
    <span className="inline-block -rotate-2 px-3 text-white" style={{ background: C.orange }}>{highlight}</span>
    {after}
  </h1>
);

// ─────────────────────────────────────────── success view

const Confetti = () => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 120 + Math.random() * 120;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          rotate: Math.random() * 540 - 270,
          color: [C.orange, C.yellow, C.royal, C.navy, "#FFA552", "#7FA0FF"][i % 6],
          size: 6 + Math.random() * 6,
          delay: Math.random() * 0.15,
        };
      }),
    []
  );
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-12 h-0 w-0">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block rounded-sm"
          style={{ width: p.size, height: p.size * 0.5, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 1.6, delay: 0.2 + p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
};

const SuccessView = ({ registration }: { registration: Registration }) => {
  const fee = registration.registrationFee ?? IQ_ARENA.registrationFee;
  const platform = registration.platformCharge ?? IQ_ARENA.platformCharge;
  const total = registration.amountPaid ?? fee + platform;

  const details = [
    { icon: CalendarDays, label: "Quiz date", value: `${IQ_ARENA.eventDay}, ${IQ_ARENA.eventDateLabel}` },
    { icon: MapPin, label: "Venue", value: `${IQ_ARENA.venue} (${IQ_ARENA.region})` },
    { icon: Sparkles, label: "Presented by", value: IQ_ARENA.organizer },
    { icon: Target, label: "In association with", value: IQ_ARENA.collaborationPartner },
    { icon: Building2, label: "Event partner", value: IQ_ARENA.eventPartner },
    { icon: Clock, label: "Mode", value: "Offline — in-person attendance" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
      <div className="relative text-center">
        <Confetti />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
          className="relative mx-auto grid h-24 w-24 place-items-center rounded-full shadow-[0_18px_40px_-12px_rgba(16,185,129,0.6)]"
          style={{ background: "linear-gradient(135deg, #10B981 0%, #34D399 100%)" }}
        >
          <CheckCircle className="h-12 w-12 text-white" />
        </motion.div>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.25em] text-emerald-600">Payment successful · Registration confirmed</p>
        <div className="mt-3">
          <PageTitle before="You're in the" highlight="Arena!" />
        </div>
        <p className="mx-auto mt-5 max-w-xl text-slate-600">
          A confirmation email with all the details has been sent to{" "}
          <span className="font-semibold" style={{ color: C.navy }}>{registration.email}</span>.
        </p>
      </div>

      {/* Ticket */}
      <div className="relative mx-auto mt-12 max-w-4xl">
        <div
          className="relative grid overflow-hidden rounded-[24px] bg-white shadow-[0_30px_60px_-30px_rgba(15,27,77,0.55)] md:grid-cols-[1fr_11rem]"
          style={gradientBorder()}
        >
          <div className="p-7 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-anton text-4xl uppercase leading-none" style={{ color: C.navy }}>
                  IQ Arena <span style={{ color: C.orange }}>2027</span>
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">Quiz Championship · Official Entry</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Confirmed
              </span>
            </div>

            <div className="mt-7 grid gap-5 rounded-2xl p-5 sm:grid-cols-2" style={{ background: G.soft }}>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Participant</p>
                <p className="mt-1 text-lg font-bold" style={{ color: C.navy }}>{registration.name}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Registration no.</p>
                <p className="mt-1 font-mono text-lg font-bold tracking-wider" style={{ color: C.orange }}>
                  {registration.registrationNumber}
                </p>
              </div>
            </div>

            <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label} className="flex gap-3">
                  <d.icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: C.orange }} />
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">{d.label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold" style={{ color: C.navy }}>{d.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-slate-200 pt-5 text-sm">
              <div className="text-slate-600">
                Paid <span className="font-bold" style={{ color: C.navy }}>{formatINR(total)}</span>{" "}
                <span className="text-slate-500">
                  ({formatINR(fee)} + {formatINR(platform)} platform fee)
                </span>
              </div>
              {registration.paymentId && (
                <div className="font-mono text-xs text-slate-500">Payment ID: {registration.paymentId}</div>
              )}
            </div>
          </div>

          {/* Stub */}
          <div
            className="relative flex flex-row items-center justify-center gap-4 overflow-hidden border-t-2 border-dashed border-white/30 p-6 md:flex-col md:border-l-2 md:border-t-0"
            style={{ background: G.navy }}
          >
            <Grain opacity={0.2} />
            <Trophy className="relative h-10 w-10" style={{ color: C.yellow }} />
            <p className="relative text-center font-anton text-lg uppercase tracking-[0.2em] text-white">Admit one</p>
            <p className="relative text-center font-mono text-xs font-bold" style={{ color: C.yellow }}>{registration.registrationNumber}</p>
          </div>
        </div>
        <div aria-hidden className="absolute -top-4 right-40 hidden h-8 w-8 rounded-full md:block" style={{ background: C.page }} />
        <div aria-hidden className="absolute -bottom-4 right-40 hidden h-8 w-8 rounded-full md:block" style={{ background: C.page }} />
      </div>

      <div className="mx-auto mt-10 max-w-4xl rounded-[22px] p-6 sm:p-8" style={gradientBorder("#FFFDFB")}>
        <Note>what happens next?</Note>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            "Entries are screened and shortlisted candidates are invited to participate.",
            "Reporting time, venue address and entry details will be sent to your email.",
            "Carry a valid college or government photo ID and your registration number on 23 January 2027.",
          ].map((t, i) => (
            <li key={t} className="flex gap-3 text-sm leading-relaxed text-slate-600">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full font-anton text-sm text-white" style={{ background: C.navy }}>
                {i + 1}
              </span>
              {t}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/iq-arena"
          className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5"
          style={{ background: G.button, boxShadow: "0 10px 30px -8px rgba(255,106,19,0.65)" }}
        >
          <Trophy className="h-5 w-5" /> Explore IQ Arena
        </Link>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 bg-white px-8 py-4 font-semibold transition-colors hover:bg-slate-50"
          style={{ borderColor: C.navy, color: C.navy }}
        >
          <Home className="h-5 w-5" /> Back to Home
        </Link>
      </div>
    </motion.div>
  );
};

// ─────────────────────────────────────────── page

const IqArenaRegister = () => {
  const [stage, setStage] = useState<Stage>("loading");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  // Defaults for display; replaced by the server's actual fees (which can differ in test mode).
  const [fees, setFees] = useState({
    registrationFee: IQ_ARENA.registrationFee as number,
    platformCharge: IQ_ARENA.platformCharge as number,
    totalPayable: IQ_ARENA.totalPayable as number,
    testMode: false,
  });
  const paidRef = useRef(false);
  const checkoutRef = useRef<Checkout | null>(loadCheckout());
  const formViewTracked = useRef(false);
  // Form-progress tracking: which fields were filled, the last one touched, and whether it was submitted.
  const progress = useRef({ started: false, filled: new Set<keyof FormState>(), last: "" as keyof FormState | "", submitted: false, sent: false });
  const formRef = useRef(form);
  formRef.current = form;

  // "Form abandoned": the student started filling the form but left without submitting it.
  useEffect(() => {
    const sendAbandoned = () => {
      const p = progress.current;
      if (!p.started || p.submitted || p.sent) return;
      p.sent = true;
      const f = formRef.current;
      const relevant = FIELD_ORDER.filter(
        (k) => (k !== "mastersAimOther" || f.mastersAim === "Other") && (k !== "entranceExamOther" || f.entranceExam === "Other"),
      );
      trackForm(IQ_EVENTS.formAbandoned, {
        fields_filled: relevant.filter((k) => isFilled(f[k])).length,
        fields_total: relevant.length,
        last_field: p.last ? FIELD_LABELS[p.last] : "",
        last_section: p.last ? FIELD_SECTION[p.last] ?? 1 : 0,
        missing_fields: relevant.filter((k) => !isFilled(f[k])).map((k) => FIELD_LABELS[k]).join(", "),
      });
    };
    const onHide = () => { if (document.visibilityState === "hidden") sendAbandoned(); };
    window.addEventListener("pagehide", sendAbandoned);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", sendAbandoned);
      document.removeEventListener("visibilitychange", onHide);
      sendAbandoned(); // leaving the page inside the site (e.g. "Back to IQ Arena")
    };
  }, []);
  useEffect(() => {
    document.title = "Register — IQ Arena 2027 | Educate Me";

    let base = EMPTY_FORM;
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      base = {
        ...EMPTY_FORM,
        name: user.name || "",
        email: user.email || "",
        mobile: String(user.phone || "").replace(/\D/g, "").slice(-10),
      };
    } catch {
      /* ignore malformed user cache */
    }
    setForm(base);

    const saved = checkoutRef.current;
    const savedStatus = saved
      ? api.post("/user/iq-arena/status", saved, authHeaders()).then(({ data }) => data.registration).catch(() => null)
      : Promise.resolve(null);

    Promise.all([api.get("/user/iq-arena/me", authHeaders()).then(({ data }) => data).catch(() => null), savedStatus])
      .then(([me, savedReg]: [{ fees?: typeof fees; registration?: Registration | null } | null, Registration | null]) => {
        if (me?.fees) setFees((f) => ({ ...f, ...me.fees }));
        const reg: Registration | null = me?.registration?.paymentStatus === "completed" ? me.registration : savedReg || me?.registration || null;
        if (reg?.paymentStatus === "completed") {
          setRegistration(reg);
          setStage("success");
          return;
        }
        if (reg) setForm(formFromRegistration(reg, base));
        setStage("form");
      });
  }, []);

  useEffect(() => {
    if (stage === "success" || stage === "unverified") window.scrollTo({ top: 0, behavior: "smooth" });
    // "Add to cart": the registration form is shown (once per visit).
    if (stage === "form" && !formViewTracked.current) {
      formViewTracked.current = true;
      track(IQ_EVENTS.addToCart, { value: fees.totalPayable });
    }
  }, [stage, fees.totalPayable]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const p = progress.current;
    p.last = key;
    if (!p.started) {
      p.started = true;
      trackForm(IQ_EVENTS.formStart, { first_field: FIELD_LABELS[key] });
    }
    if (isFilled(value) && !p.filled.has(key)) {
      p.filled.add(key);
      trackForm(IQ_EVENTS.formField, {
        field_name: FIELD_LABELS[key],
        field_section: FIELD_SECTION[key] ?? 1,
        fields_filled_so_far: p.filled.size,
      });
    }
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const showSuccess = (reg: Registration, justPaid = false) => {
    setRegistration(reg);
    setStage("success");
    if (justPaid) trackPurchaseOnce(reg.registrationNumber, reg.amountPaid ?? fees.totalPayable);
  };

  const pollForConfirmation = async () => {
    for (let i = 0; i < 6; i++) {
      await sleep(3000);
      try {
        const { data } = checkoutRef.current
          ? await api.post("/user/iq-arena/status", checkoutRef.current, authHeaders())
          : await api.get("/user/iq-arena/me", authHeaders());
        if (data.registration?.paymentStatus === "completed") {
          showSuccess(data.registration, true);
          return true;
        }
      } catch {
        /* keep polling */
      }
    }
    return false;
  };

  const confirmPayment = async (registrationId: string, response: Record<string, string>) => {
    paidRef.current = true;
    setStage("verifying");
    try {
      const { data } = await api.post(
        "/user/iq-arena/confirm-payment",
        {
          registrationId,
          clientKey: checkoutRef.current?.clientKey,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        },
        authHeaders()
      );
      showSuccess(data.registration, true);
    } catch {
      // The Razorpay webhook may still confirm it server-side; give it a few seconds.
      const confirmed = await pollForConfirmation();
      if (!confirmed) setStage("unverified");
    }
  };

  const openCheckout = (order: CreateOrderResponse, registrationId: string) => {
    paidRef.current = false;
    const rzp = new window.Razorpay({
      key: order.key,
      amount: order.order.amount,
      currency: order.order.currency,
      order_id: order.order.id,
      name: "Educate Me",
      description: "IQ Arena 2027 — Registration",
      image: `${window.location.origin}/logo.png`,
      prefill: order.prefill,
      notes: { event: "IQ Arena 2027" },
      theme: { color: "#f97316" },
      handler: (response: Record<string, string>) => confirmPayment(registrationId, response),
      modal: {
        confirm_close: true,
        ondismiss: () => {
          if (paidRef.current) return;
          track(IQ_EVENTS.checkoutAbandoned, { value: order.payableAmount, reason: "closed" });
          setStage("form");
          toast("Payment not completed", {
            description: "Your details are saved. You can complete the payment anytime.",
          });
        },
      },
    });
    rzp.on("payment.failed", (resp: RazorpayFailure) => {
      track(IQ_EVENTS.checkoutAbandoned, { value: order.payableAmount, reason: "payment_failed" });
      toast.error(resp?.error?.description || "Payment failed. Please try again.");
    });
    rzp.open();
    track(IQ_EVENTS.beginCheckout, { value: order.payableAmount });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    const firstError = FIELD_ORDER.find((k) => errs[k]);
    if (firstError) {
      document.getElementById(`field-${firstError}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error("Please complete the highlighted fields");
      return;
    }
    if (!window.Razorpay) {
      toast.error("Payment gateway could not load. Please refresh the page and try again.");
      return;
    }

    progress.current.submitted = true;
    track(IQ_EVENTS.formSubmit, { value: fees.totalPayable });
    setStage("processing");
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        graduationStream: form.graduationStream.trim(),
        graduationYear: Number(form.graduationYear),
        cgpa10: Number(form.cgpa10),
        cgpa12: Number(form.cgpa12),
      };
      const { data: regRes } = await api.post("/user/iq-arena/register", payload, authHeaders());
      const registrationId = regRes.registration._id;
      checkoutRef.current = { registrationId, clientKey: regRes.clientKey };
      saveCheckout(checkoutRef.current);
      const { data: orderRes } = await api.post("/user/iq-arena/create-order", checkoutRef.current, authHeaders());
      openCheckout(orderRes, registrationId);
    } catch (err) {
      const res = isAxiosError(err) ? err.response : undefined;
      if (res?.status === 409 && res.data?.alreadyRegistered && res.data.registration) {
        toast.success("You're already registered for IQ Arena 2027!");
        showSuccess(res.data.registration);
        return;
      }
      toast.error(res?.data?.message || "Something went wrong. Please try again.");
      setStage("form");
    }
  };

  const recheckStatus = async () => {
    setStage("verifying");
    const confirmed = await pollForConfirmation();
    if (!confirmed) setStage("unverified");
  };

  const stepIndex = stage === "success" ? 2 : stage === "processing" || stage === "verifying" || stage === "unverified" ? 1 : 0;
  const busy = stage === "processing" || stage === "verifying";

  return (
    <div className="min-h-screen overflow-x-clip font-poppins text-slate-900" style={{ background: C.page }}>
      <Header />

      <main className="relative overflow-hidden pb-24 pt-32">
        {/* soft brand glow behind the heading */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px]">
          <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#FF6A13]/10 blur-3xl" />
          <div className="absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#2453E0]/10 blur-3xl" />
        </div>
        <div className="container relative mx-auto max-w-6xl px-4">
          <Link
            to="/iq-arena"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:text-[#FF6A13]"
            style={{ color: C.navy }}
          >
            <ArrowLeft className="h-4 w-4" /> Back to IQ Arena 2027
          </Link>

          {stage !== "loading" && (
            <div className="mb-12">
              <Stepper current={stepIndex} />
            </div>
          )}

          {stage === "loading" && (
            <div className="grid min-h-[50vh] place-items-center">
              <Loader2 className="h-10 w-10 animate-spin" style={{ color: C.orange }} />
            </div>
          )}

          {stage === "success" && registration && <SuccessView registration={registration} />}

          {stage === "unverified" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-xl rounded-[22px] border-2 border-amber-300 bg-amber-50 p-8 text-center"
            >
              <Clock className="mx-auto h-12 w-12 text-amber-500" />
              <h1 className="mt-5 font-anton text-3xl uppercase leading-none" style={{ color: C.navy }}>
                We're confirming your payment
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Your payment was received by the gateway but confirmation is taking longer than usual. Please do not pay
                again. You will receive a confirmation email as soon as it is verified. If you don't hear from us within a
                few hours, write to <span className="font-semibold" style={{ color: C.navy }}>{IQ_ARENA.contactEmail}</span>.
              </p>
              <button
                onClick={recheckStatus}
                className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5"
                style={{ background: C.navy }}
              >
                Check status again
              </button>
            </motion.div>
          )}

          {(stage === "form" || busy) && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 text-center"
              >
                <Note>iq arena 2027 · registration</Note>
                <div className="mt-3">
                  <PageTitle before="Claim your seat in the" highlight="Arena" />
                </div>
                <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
                  Fill in your details, confirm the declarations and pay securely. Your registration is confirmed only after
                  a successful payment.
                </p>
              </motion.div>

              {fees.testMode && (
                <div className="mx-auto mb-8 max-w-3xl rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 px-5 py-3 text-center text-sm font-bold text-amber-800">
                  TEST MODE: the server is charging {formatINR(fees.totalPayable)} instead of ₹159. Remove
                  IQ_ARENA_TEST_AMOUNT from backend/.env before going live.
                </div>
              )}

              <div className="grid gap-8 lg:grid-cols-3">
                <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-2">
                  {/* 1 — Personal */}
                  <FormSection step={1} title="Personal details" subtitle="Tell us who you are" icon={User}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="name" label="Full name" error={errors.name} className="sm:col-span-2">
                        <Input
                          id="name"
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="As on your college ID"
                          autoComplete="name"
                          maxLength={100}
                          className={inputClass}
                        />
                      </Field>
                      <Field id="email" label="Email address" error={errors.email} hint="Your confirmation will be sent here">
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => update("email", e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          className={inputClass}
                        />
                      </Field>
                      <Field id="mobile" label="Mobile number" error={errors.mobile}>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                            +91
                          </span>
                          <Input
                            id="mobile"
                            inputMode="numeric"
                            value={form.mobile}
                            onChange={(e) => update("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                            placeholder="98765 43210"
                            autoComplete="tel-national"
                            className={`${inputClass} pl-14`}
                          />
                        </div>
                      </Field>
                      <Field id="gender" label="Gender" error={errors.gender} className="sm:col-span-2">
                        <ChipGroup
                          options={GENDER_OPTIONS}
                          value={form.gender}
                          onChange={(v) => update("gender", v)}
                          cols="grid-cols-2 sm:grid-cols-4"
                          invalid={!!errors.gender}
                        />
                      </Field>
                      <Field id="city" label="City" error={errors.city}>
                        <Input
                          id="city"
                          value={form.city}
                          onChange={(e) => update("city", e.target.value)}
                          placeholder="e.g. Noida"
                          autoComplete="address-level2"
                          className={inputClass}
                        />
                      </Field>
                      <Field id="state" label="State" error={errors.state}>
                        <Select value={form.state} onValueChange={(v) => update("state", v)}>
                          <SelectTrigger id="state" className={selectTriggerClass}>
                            <SelectValue placeholder="Select your state" />
                          </SelectTrigger>
                          <SelectContent className={selectContentClass}>
                            {INDIAN_STATES.map((s) => (
                              <SelectItem key={s} value={s} className={selectItemClass}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                  </FormSection>

                  {/* 2 — Academic */}
                  <FormSection step={2} title="Academic profile" subtitle="Your graduation and school scores" icon={GraduationCap}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="collegeYear" label="College year" error={errors.collegeYear} className="sm:col-span-2">
                        <ChipGroup
                          options={COLLEGE_YEAR_OPTIONS}
                          value={form.collegeYear}
                          onChange={(v) => update("collegeYear", v)}
                          cols="grid-cols-2"
                          invalid={!!errors.collegeYear}
                        />
                      </Field>
                      <Field id="graduationYear" label="Graduation year" error={errors.graduationYear} hint="2027 or earlier">
                        <Select value={form.graduationYear} onValueChange={(v) => update("graduationYear", v)}>
                          <SelectTrigger id="graduationYear" className={selectTriggerClass}>
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                          <SelectContent className={selectContentClass}>
                            {GRADUATION_YEAR_OPTIONS.map((y) => (
                              <SelectItem key={y} value={y} className={selectItemClass}>
                                {y}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field id="graduationStream" label="Graduation stream" error={errors.graduationStream}>
                        <Input
                          id="graduationStream"
                          value={form.graduationStream}
                          onChange={(e) => update("graduationStream", e.target.value)}
                          placeholder="e.g. B.Com, B.Tech CSE, BBA"
                          className={inputClass}
                        />
                      </Field>
                      <Field id="cgpa10" label="10th CGPA (out of 10)" error={errors.cgpa10}>
                        <Input
                          id="cgpa10"
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          min={0}
                          max={10}
                          value={form.cgpa10}
                          onChange={(e) => update("cgpa10", e.target.value)}
                          placeholder="e.g. 8.6"
                          className={inputClass}
                        />
                      </Field>
                      <Field id="cgpa12" label="12th CGPA (out of 10)" error={errors.cgpa12}>
                        <Input
                          id="cgpa12"
                          type="number"
                          inputMode="decimal"
                          step="0.01"
                          min={0}
                          max={10}
                          value={form.cgpa12}
                          onChange={(e) => update("cgpa12", e.target.value)}
                          placeholder="e.g. 8.2"
                          className={inputClass}
                        />
                      </Field>
                    </div>
                  </FormSection>

                  {/* 3 — Aspirations */}
                  <FormSection step={3} title="Your aspirations" subtitle="Where you're headed next" icon={Target}>
                    <div className="space-y-6">
                      <Field id="mastersAim" label="Master's degree you're aiming for" error={errors.mastersAim}>
                        <ChipGroup
                          options={MASTERS_AIM_OPTIONS}
                          value={form.mastersAim}
                          onChange={(v) => update("mastersAim", v)}
                          invalid={!!errors.mastersAim}
                        />
                      </Field>
                      <AnimatePresence initial={false}>
                        {form.mastersAim === "Other" && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                            <Field id="mastersAimOther" label="Please specify" error={errors.mastersAimOther}>
                              <Input
                                id="mastersAimOther"
                                value={form.mastersAimOther}
                                onChange={(e) => update("mastersAimOther", e.target.value)}
                                placeholder="e.g. MA Economics, M.Des"
                                className={inputClass}
                              />
                            </Field>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <Field id="entranceExam" label="Entrance exam" error={errors.entranceExam}>
                        <ChipGroup
                          options={ENTRANCE_EXAM_OPTIONS}
                          value={form.entranceExam}
                          onChange={(v) => update("entranceExam", v)}
                          cols="grid-cols-2 sm:grid-cols-4"
                          invalid={!!errors.entranceExam}
                        />
                      </Field>
                      <AnimatePresence initial={false}>
                        {form.entranceExam === "Other" && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                            <Field id="entranceExamOther" label="Please specify" error={errors.entranceExamOther}>
                              <Input
                                id="entranceExamOther"
                                value={form.entranceExamOther}
                                onChange={(e) => update("entranceExamOther", e.target.value)}
                                placeholder="e.g. SNAP, IIFT, CUET-PG"
                                className={inputClass}
                              />
                            </Field>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </FormSection>

                  {/* 4 — Declarations */}
                  <FormSection step={4} title="Declarations" subtitle="Required before payment" icon={FileText}>
                    <div className="space-y-4">
                      <div id="field-offlineEventAccepted" className="scroll-mt-32">
                        <label
                          htmlFor="offlineEventAccepted"
                          className={`flex cursor-pointer gap-4 rounded-2xl border-2 p-5 transition-colors ${
                            form.offlineEventAccepted
                              ? "border-[#FF6A13] bg-orange-50"
                              : errors.offlineEventAccepted
                                ? "border-rose-300 bg-rose-50"
                                : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <Checkbox
                            id="offlineEventAccepted"
                            checked={form.offlineEventAccepted}
                            onCheckedChange={(c) => update("offlineEventAccepted", c === true)}
                            className="mt-0.5 h-5 w-5 rounded-md border-slate-400 data-[state=checked]:border-[#FF6A13] data-[state=checked]:bg-[#FF6A13] data-[state=checked]:text-white"
                          />
                          <span className="text-sm leading-relaxed text-slate-600">
                            <span className="mb-1 flex items-center gap-2 font-bold" style={{ color: C.navy }}>
                              <MapPin className="h-4 w-4" style={{ color: C.orange }} /> This is an OFFLINE event
                            </span>
                            I understand that IQ Arena 2027 will be held in person on {IQ_ARENA.eventDateLabel} at{" "}
                            {IQ_ARENA.venue} ({IQ_ARENA.region}), and I will attend the event physically.
                          </span>
                        </label>
                        {errors.offlineEventAccepted && (
                          <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.offlineEventAccepted}</p>
                        )}
                      </div>

                      <div id="field-termsAccepted" className="scroll-mt-32">
                        <div
                          className={`flex gap-4 rounded-2xl border-2 p-5 transition-colors ${
                            form.termsAccepted
                              ? "border-[#FF6A13] bg-orange-50"
                              : errors.termsAccepted
                                ? "border-rose-300 bg-rose-50"
                                : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <Checkbox
                            id="termsAccepted"
                            checked={form.termsAccepted}
                            onCheckedChange={(c) => update("termsAccepted", c === true)}
                            className="mt-0.5 h-5 w-5 rounded-md border-slate-400 data-[state=checked]:border-[#FF6A13] data-[state=checked]:bg-[#FF6A13] data-[state=checked]:text-white"
                          />
                          <div className="text-sm leading-relaxed text-slate-600">
                            <label htmlFor="termsAccepted" className="mb-1 flex cursor-pointer items-center gap-2 font-bold" style={{ color: C.navy }}>
                              <ShieldCheck className="h-4 w-4" style={{ color: C.orange }} /> Terms & Conditions
                            </label>
                            <label htmlFor="termsAccepted" className="cursor-pointer">
                              I have read and accept the{" "}
                            </label>
                            <button
                              type="button"
                              onClick={() => setTermsOpen(true)}
                              className="font-semibold underline underline-offset-4 hover:text-[#FF6A13]"
                              style={{ color: C.royal }}
                            >
                              IQ Arena 2027 Terms & Conditions
                            </button>
                            , including the non-refundable registration and platform fee.
                          </div>
                        </div>
                        {errors.termsAccepted && (
                          <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.termsAccepted}</p>
                        )}
                      </div>
                    </div>
                  </FormSection>

                  <button
                    type="submit"
                    disabled={busy || !form.offlineEventAccepted || !form.termsAccepted}
                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full py-5 text-lg font-semibold text-white transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                    style={{ background: G.button, boxShadow: "0 10px 30px -8px rgba(255,106,19,0.65), 0 0 0 1px rgba(255,255,255,0.15) inset" }}
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    {busy ? <Loader2 className="relative h-5 w-5 animate-spin" /> : <Lock className="relative h-5 w-5" />}
                    <span className="relative">{busy ? "Please wait…" : `Proceed to Pay ${formatINR(fees.totalPayable)}`}</span>
                  </button>
                  {(!form.offlineEventAccepted || !form.termsAccepted) && (
                    <p className="text-center text-xs text-slate-500">
                      Tick both declarations above to enable payment.
                    </p>
                  )}
                </form>

                {/* Summary */}
                <aside className="lg:col-span-1">
                  <div className="space-y-5 lg:sticky lg:top-28">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="relative overflow-hidden rounded-[22px] p-6 text-white shadow-[0_30px_60px_-30px_rgba(15,27,77,0.8)]"
                      style={{ background: G.navy }}
                    >
                      <Grain opacity={0.18} />
                      <div className="relative">
                        <div className="flex items-center gap-3">
                          <div className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: C.yellow }}>
                            <Trophy className="h-6 w-6" style={{ color: C.navy }} />
                          </div>
                          <div>
                            <p className="font-anton text-2xl uppercase leading-none">
                              IQ Arena <span style={{ color: C.yellow }}>2027</span>
                            </p>
                            <p className="mt-1 text-xs text-white/65">The Ultimate Quiz Championship</p>
                          </div>
                        </div>

                        <ul className="mt-6 space-y-3 text-sm">
                          <li className="flex gap-3 text-white/85">
                            <CalendarDays className="h-4 w-4 shrink-0" style={{ color: C.yellow }} />
                            {IQ_ARENA.eventDay}, {IQ_ARENA.eventDateLabel}
                          </li>
                          <li className="flex gap-3 text-white/85">
                            <MapPin className="h-4 w-4 shrink-0" style={{ color: C.yellow }} />
                            {IQ_ARENA.venue} ({IQ_ARENA.region})
                          </li>
                          <li className="flex gap-3 text-white/85">
                            <BookOpen className="h-4 w-4 shrink-0" style={{ color: C.yellow }} />
                            5 rounds · Offline event
                          </li>
                        </ul>

                        {/* Fee ticket */}
                        <div className="relative mt-6 rounded-2xl bg-white p-5 text-sm text-slate-600">
                          <div className="flex justify-between">
                            <span>Registration fee</span>
                            <span className="font-semibold" style={{ color: C.navy }}>{formatINR(fees.registrationFee)}</span>
                          </div>
                          <div className="mt-2.5 flex justify-between">
                            <span>Platform fee</span>
                            <span className="font-semibold" style={{ color: C.navy }}>{formatINR(fees.platformCharge)}</span>
                          </div>
                          <div className="relative -mx-5 my-4 border-t-2 border-dashed border-slate-200">
                            <span aria-hidden className="absolute -left-3 -top-3 h-6 w-6 rounded-full" style={{ background: "#16287A" }} />
                            <span aria-hidden className="absolute -right-3 -top-3 h-6 w-6 rounded-full" style={{ background: "#1E3AA8" }} />
                          </div>
                          <div className="flex items-end justify-between">
                            <span className="font-semibold" style={{ color: C.navy }}>Total payable</span>
                            <span className="font-anton text-4xl leading-none" style={{ color: C.navy }}>{formatINR(fees.totalPayable)}</span>
                          </div>
                        </div>

                        <p className="mb-3 mt-6 text-center font-caveat text-xl font-bold" style={{ color: C.yellow }}>
                          the arena opens in
                        </p>
                        <Countdown size="sm" />
                      </div>
                    </motion.div>

                    <div className="space-y-3 rounded-[22px] p-5 text-sm" style={gradientBorder()}>
                      {[
                        { icon: ShieldCheck, text: "100% secure payment via Razorpay" },
                        { icon: Mail, text: "Instant confirmation email after payment" },
                        { icon: User, text: "One registration per participant" },
                      ].map((t) => (
                        <div key={t.text} className="flex items-center gap-3 text-slate-600">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-50">
                            <t.icon className="h-4 w-4 text-emerald-600" />
                          </span>
                          {t.text}
                        </div>
                      ))}
                    </div>

                    <div className="rounded-[22px] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: C.orange }}>Presented by</p>
                      <div className="mt-3 flex items-center gap-3">
                        <img src="/iq-arena-assets/educate-me-logo.webp" alt={IQ_ARENA.organizer} className="h-10 w-auto object-contain" />
                        <span className="font-anton text-lg" style={{ color: C.orange }}>×</span>
                        <img src="/iq-arena-assets/career-critics-logo.webp" alt={IQ_ARENA.collaborationPartner} className="h-10 w-auto object-contain" />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-500">
                        <span className="font-semibold" style={{ color: C.navy }}>{IQ_ARENA.organizer}</span> · In association
                        with <span className="font-semibold" style={{ color: C.navy }}>{IQ_ARENA.collaborationPartner}</span> · Event
                        partner <span className="font-semibold" style={{ color: C.navy }}>{IQ_ARENA.eventPartner}</span>
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Processing overlay */}
      <AnimatePresence>
        {busy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid place-items-center bg-[#0F1B4D]/60 backdrop-blur-sm"
          >
            <div className="rounded-[22px] bg-white px-10 py-8 text-center shadow-2xl">
              <Loader2 className="mx-auto h-10 w-10 animate-spin" style={{ color: C.orange }} />
              <p className="mt-4 font-semibold" style={{ color: C.navy }}>
                {stage === "verifying" ? "Confirming your payment…" : "Opening secure payment…"}
              </p>
              <p className="mt-1 text-sm text-slate-500">Please don't close or refresh this page.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms dialog */}
      <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto border-slate-200 bg-white font-poppins">
          <DialogHeader>
            <DialogTitle className="font-anton text-3xl font-normal uppercase leading-none" style={{ color: C.navy }}>
              IQ Arena 2027 — Terms & Conditions
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              Please read carefully before completing your registration.
            </DialogDescription>
          </DialogHeader>
          {/* The shared terms component is styled for a dark card, same as the /iq-arena/terms page. */}
          <div className="mt-2 rounded-2xl p-5 text-white sm:p-7" style={{ background: C.navy }}>
            <IqArenaTerms />
          </div>
          <div className="sticky bottom-0 -mx-6 -mb-6 mt-4 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={() => setTermsOpen(false)}
              className="rounded-full border-2 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50"
              style={{ borderColor: C.navy, color: C.navy }}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                update("termsAccepted", true);
                setTermsOpen(false);
              }}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              style={{ background: G.button }}
            >
              I Accept
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default IqArenaRegister;
