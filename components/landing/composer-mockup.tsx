import { CalendarClock, Check, ImagePlus, Sparkles } from "lucide-react";

/**
 * A static, decorative rebuild of the composer used as the hero visual.
 * Hidden from assistive tech: the hero copy already says what it shows.
 */
export function ComposerMockup() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl select-none">
      {/* Main composer card */}
      <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-[0_24px_60px_-20px_rgba(79,70,229,0.35)]">
        <div className="flex flex-wrap gap-2">
          {[
            { name: "Bluesky", on: true, dot: "bg-sky-500" },
            { name: "LinkedIn", on: true, dot: "bg-blue-700" },
            { name: "X", on: true, dot: "bg-slate-900" },
            { name: "Pinterest", on: false, dot: "bg-red-600" },
          ].map((a) => (
            <span
              key={a.name}
              className={
                a.on
                  ? "inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-900"
                  : "inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500"
              }
            >
              <span className={`size-2 rounded-full ${a.on ? a.dot : "bg-slate-300"}`} />
              {a.name}
            </span>
          ))}
        </div>

        <div className="mt-4 flex gap-1 border-b border-slate-100 text-xs font-medium">
          <span className="rounded-t-md px-3 py-2 text-slate-500">All</span>
          <span className="rounded-t-md border-b-2 border-indigo-600 px-3 py-2 text-indigo-700">LinkedIn</span>
          <span className="rounded-t-md px-3 py-2 text-slate-500">X</span>
        </div>

        <div className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700">
          <p>
            We just opened bookings for spring workshops. Small groups, real feedback, and coffee that
            doesn&rsquo;t taste like a waiting room.
          </p>
          <p className="text-slate-500">Three seats left for March. Link in comments.</p>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ImagePlus className="size-4" /> 1 image
          </span>
          <span>
            <span className="font-semibold text-emerald-700">212</span> / 3,000
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white">
            <CalendarClock className="size-4" /> Next free slot · Tue 9:00
          </span>
          <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">
            Post now
          </span>
        </div>
      </div>

      {/* AI suggestion card */}
      <div className="absolute -top-16 -right-3 hidden w-60 rounded-xl border border-violet-200 bg-white p-3 shadow-lg sm:block lg:-right-10">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-700">
          <Sparkles className="size-3.5" /> Rewritten in your voice
        </p>
        <p className="mt-1.5 text-xs leading-snug text-slate-600">
          Shorter for X, warmer for LinkedIn. Same idea, three tones.
        </p>
      </div>

      {/* Published toast */}
      <div className="absolute -bottom-14 -left-3 hidden items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 shadow-lg sm:flex lg:-left-10">
        <span className="grid size-7 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <Check className="size-4" />
        </span>
        <span className="text-xs">
          <span className="block font-semibold text-slate-900">Published to Bluesky</span>
          <span className="text-slate-500">LinkedIn and X queued for Tue 9:00</span>
        </span>
      </div>
    </div>
  );
}
