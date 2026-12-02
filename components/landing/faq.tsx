"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Is the free plan really free?",
    a: "Yes. No card, no trial that runs out. You get 3 accounts, 30 posts and 30 AI generations every month for as long as you like.",
  },
  {
    q: "Which networks can I post to?",
    a: "Bluesky, LinkedIn, Pinterest and YouTube on every plan. X, Instagram, TikTok, Facebook and Threads are on the Creator and Pro plans.",
  },
  {
    q: "Why are X, Instagram and TikTok only on paid plans?",
    a: "X charges us for every post sent through its API, and Instagram, TikTok, Facebook and Threads currently run through a partner service that charges per profile. Keeping them on paid plans is how the free plan stays free.",
  },
  {
    q: "Does the AI post things without asking me?",
    a: "No. The AI writes drafts and rewrites. Nothing goes out until you press Post now or schedule it.",
  },
  {
    q: "How does it learn my voice?",
    a: "Paste 5 to 20 posts you've written before. The AI uses them as examples of how you sound when it drafts or rewrites.",
  },
  {
    q: "What happens if a post fails?",
    a: "You'll see it in the Failed tab with a plain-English reason, like a disconnected account, and a button to retry. We retry short outages for you automatically.",
  },
];

export function Faq() {
  return (
    <Accordion className="divide-y divide-indigo-100 rounded-2xl border border-indigo-100 bg-white px-6">
      {FAQS.map((f) => (
        <AccordionItem key={f.q} className="border-0">
          <AccordionTrigger className="min-h-11 cursor-pointer py-5 text-base font-semibold text-indigo-950 hover:no-underline">
            {f.q}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-base leading-relaxed text-slate-600">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
