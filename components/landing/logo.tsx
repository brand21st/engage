import Link from "next/link";
import { cn } from "cn";

/** Wordmark: "engage" + a ring "O" + "Yes". The ring is the brand mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="engage O Yes home"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-lg font-bold tracking-tight text-indigo-950 outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/50",
        className
      )}
    >
      <span>engage</span>
      <span
        aria-hidden="true"
        className="inline-block size-5 rounded-full border-[5px] border-indigo-600 bg-white shadow-[inset_0_0_0_2px_#a5b4fc]"
      />
      <span className="text-indigo-600">Yes</span>
    </Link>
  );
}
