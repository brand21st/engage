import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarClock,
  Eye,
  Link2,
  PenLine,
  Plug,
  RotateCcw,
  Ban,
  Sparkles,
  Wallet,
  Feather,
} from "lucide-react";
import { Logo } from "@/components/landing/logo";
import { ComposerMockup } from "@/components/landing/composer-mockup";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";

const focusRing = "outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/50";
const primaryCta = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-base font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-indigo-700 ${focusRing}`;
const secondaryCta = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-6 text-base font-semibold text-indigo-900 transition-colors duration-200 hover:bg-indigo-50 ${focusRing}`;

const FREE_NETWORKS = ["Bluesky", "LinkedIn", "Pinterest", "YouTube"];
const PAID_NETWORKS = ["X", "Instagram", "TikTok", "Facebook", "Threads"];

const PILLARS = [
  {
    icon: Wallet,
    title: "Free for real",
    body: "A free plan that stays free. No card at sign-up, no seven-day countdown, no surprise paywall on post six.",
  },
  {
    icon: Feather,
    title: "Simple on purpose",
    body: "One screen to write, one to see your week. No modes to switch, no tutorial to sit through.",
  },
  {
    icon: Sparkles,
    title: "Sounds like you",
    body: "Paste a few past posts. The AI writer learns your tone and rewrites each idea to fit every network.",
  },
];

const STEPS = [
  {
    icon: Plug,
    title: "Connect your accounts",
    body: "Sign in to each network once. Add more than one account per network if you run several brands.",
  },
  {
    icon: PenLine,
    title: "Write once",
    body: "Draft the post yourself or from a topic or link. Tweak any network on its own tab, with live previews and character counts.",
  },
  {
    icon: CalendarClock,
    title: "Schedule it",
    body: "Post now, pick a time, or drop it into your next free weekly slot. We publish it and tell you when it's live.",
  },
];

const FEATURES = [
  {
    icon: Eye,
    title: "See it before it posts",
    body: "Per-network previews and character counts catch the too-long X post before your followers do.",
    span: "md:col-span-2",
  },
  {
    icon: Link2,
    title: "Repurpose a link",
    body: "Paste an article or your own notes and get draft posts for each network.",
    span: "",
  },
  {
    icon: CalendarDays,
    title: "A calendar you'll use",
    body: "Week and month views. Drag a post to move it. Set weekly slots once and stop picking times.",
    span: "",
  },
  {
    icon: RotateCcw,
    title: "Nothing fails quietly",
    body: "If a post doesn't go out, you see why in plain English, with a retry button. Short outages are retried for you.",
    span: "md:col-span-2",
  },
  {
    icon: Ban,
    title: "No branding on your posts",
    body: "Your posts are yours. We never add a “sent with” tag, on any plan.",
    span: "md:col-span-3",
  },
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-[#F7F6FF] text-indigo-950">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-indigo-100/70 bg-[#F7F6FF]/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-medium text-slate-600 md:flex">
            {[
              ["How it works", "#how"],
              ["Features", "#features"],
              ["Pricing", "#pricing"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className={`rounded-lg px-3 py-2 transition-colors duration-200 hover:text-indigo-900 ${focusRing}`}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className={`hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:text-indigo-900 sm:inline-flex ${focusRing}`}
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={`inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-indigo-700 ${focusRing}`}
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(129,140,248,0.35),transparent)]"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pt-16 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none">
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Free plan · no card needed
              </p>
              <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Post everywhere.{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
                  Sound like you.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-slate-600">
                engage O Yes is the simple social media scheduler for creators and small businesses. Write once,
                let the AI adapt it to every network in your voice, and schedule the week in minutes.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/sign-up" className={primaryCta}>
                  Start free <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href="#how" className={secondaryCta}>
                  See how it works
                </a>
              </div>
              <p className="mt-5 text-sm text-slate-500">3 accounts · 30 posts a month · 30 AI drafts — free, forever.</p>
            </div>

            <div className="pt-12 pb-10 lg:pt-0 lg:pb-0 animate-in fade-in slide-in-from-bottom-6 delay-150 duration-700 fill-mode-backwards motion-reduce:animate-none">
              <ComposerMockup />
            </div>
          </div>
        </section>

        {/* Networks */}
        <section aria-labelledby="networks-title" className="border-y border-indigo-100 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-5 py-10 text-center">
            <h2 id="networks-title" className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
              One post, every network
            </h2>
            <ul className="flex flex-wrap justify-center gap-2.5">
              {FREE_NETWORKS.map((n) => (
                <li key={n} className="rounded-full border border-indigo-100 bg-[#F7F6FF] px-4 py-2 text-sm font-semibold text-indigo-950">
                  {n}
                </li>
              ))}
              {PAID_NETWORKS.map((n) => (
                <li key={n} className="rounded-full border border-dashed border-violet-200 px-4 py-2 text-sm font-semibold text-violet-800">
                  {n}
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-500">
              <span className="font-medium text-violet-800">Dashed</span> networks are on Creator and Pro plans.
            </p>
          </div>
        </section>

        {/* Pillars */}
        <section aria-labelledby="why-title" className="mx-auto max-w-6xl px-5 py-24">
          <div className="max-w-2xl">
            <h2 id="why-title" className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Scheduling shouldn&rsquo;t need a manual or a credit card
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Most schedulers are built for agencies and automation fans. We built this one for people who just want
              their posts out, on time, sounding right.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-indigo-100 bg-white p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-20 bg-indigo-950 text-white">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <h2 id="how-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
              From idea to scheduled in three steps
            </h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="relative">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full border-2 border-indigo-400 text-sm font-bold text-indigo-200">
                      {i + 1}
                    </span>
                    <Icon className="size-5 text-indigo-300" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 leading-relaxed text-indigo-200">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" aria-labelledby="features-title" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <div className="max-w-2xl">
            <h2 id="features-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need, nothing you don&rsquo;t
            </h2>
            <p className="mt-4 text-lg text-slate-600">The parts of scheduling that actually save you time.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body, span }) => (
              <div
                key={title}
                className={`rounded-2xl border border-indigo-100 bg-white p-7 transition-shadow duration-300 hover:shadow-[0_16px_40px_-20px_rgba(79,70,229,0.35)] ${span}`}
              >
                <Icon className="size-6 text-indigo-600" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-20 border-t border-indigo-100 bg-[#EFEDFF]">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="pricing-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
                Start free. Upgrade when it pays for itself.
              </h2>
              <p className="mt-4 text-lg text-slate-600">Simple plans, priced for people, not agencies.</p>
            </div>
            <div className="mt-10">
              <Pricing />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-24">
          <h2 id="faq-title" className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Questions, answered
          </h2>
          <div className="mt-10">
            <Faq />
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pb-24">
          <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 px-8 py-16 text-center text-white">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Your next week of posts, done before lunch.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">
              Free plan, no card. Connect an account and schedule your first post in about two minutes.
            </p>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-base font-semibold text-indigo-700 transition-colors duration-200 outline-none hover:bg-indigo-50 focus-visible:ring-3 focus-visible:ring-white/60"
            >
              Start free <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-indigo-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row">
          <Logo className="text-base" />
          <nav aria-label="Footer" className="flex gap-5">
            <a href="#pricing" className={`rounded hover:text-indigo-900 ${focusRing}`}>Pricing</a>
            <a href="#faq" className={`rounded hover:text-indigo-900 ${focusRing}`}>FAQ</a>
            <Link href="/sign-in" className={`rounded hover:text-indigo-900 ${focusRing}`}>Sign in</Link>
          </nav>
          <p>© {new Date().getFullYear()} engage O Yes</p>
        </div>
      </footer>
    </div>
  );
}
