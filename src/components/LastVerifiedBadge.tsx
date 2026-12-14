import { ShieldCheck } from "lucide-react";
import { pricingData } from "@/lib/pricing";

interface LastVerifiedBadgeProps {
  date?: string;
  className?: string;
}

export function LastVerifiedBadge({
  date = pricingData.lastUpdated,
  className = "",
}: LastVerifiedBadgeProps) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300 ${className}`}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      <span>Pricing Last Verified:</span>
      <time
        dateTime={date}
        className="font-mono font-semibold tabular-nums"
      >
        {date}
      </time>
    </div>
  );
}
