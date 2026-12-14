"use client";

import { useEffect, useRef } from "react";

export type AdFormat = "horizontal" | "rectangle" | "vertical";

export interface AdSlotProps {
  slotId: string;
  format?: AdFormat;
  className?: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const FORMAT_SPECS: Record<
  AdFormat,
  {
    containerClass: string;
    adFormatAttr: string;
    dimensionHint: string;
  }
> = {
  horizontal: {
    containerClass: "min-h-[96px] sm:min-h-[106px] w-full",
    adFormatAttr: "horizontal",
    dimensionHint: "728×90 / Responsive Leaderboard",
  },
  rectangle: {
    containerClass: "min-h-[268px] w-full max-w-[360px] mx-auto",
    adFormatAttr: "rectangle",
    dimensionHint: "300×250 / Medium Rectangle",
  },
  vertical: {
    containerClass: "min-h-[616px] w-full max-w-[320px] mx-auto",
    adFormatAttr: "vertical",
    dimensionHint: "300×600 / Half-Page Vertical",
  },
};

export function AdSlot({
  slotId,
  format = "horizontal",
  className = "",
  label = "Advertisement",
}: AdSlotProps) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_ID?.trim();
  const pushedRef = useRef(false);
  const spec = FORMAT_SPECS[format];

  useEffect(() => {
    if (!adsenseClientId || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or not initialized yet
    }
  }, [adsenseClientId]);

  return (
    <aside
      aria-label={label}
      className={`my-6 flex flex-col items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100/70 p-2 text-center dark:border-slate-800/90 dark:bg-slate-900/50 ${spec.containerClass} ${className}`}
      style={{ contain: "layout paint" }}
    >
      <span className="mb-1 select-none font-mono text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </span>

      {adsenseClientId ? (
        <ins
          className="adsbygoogle block w-full overflow-hidden"
          style={{ display: "block" }}
          data-ad-client={adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format={spec.adFormatAttr}
          data-full-width-responsive="true"
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded border border-dashed border-slate-300/80 bg-white/60 px-4 py-3 text-xs text-slate-500 w-full dark:border-slate-700/80 dark:bg-slate-950/40 dark:text-slate-400">
          <div className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">
            AdSlot Reserved • <span className="tabular-nums">{spec.dimensionHint}</span>
          </div>
          <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
            slotId=&quot;{slotId}&quot; • Zero-CLS container (set{" "}
            <code>NEXT_PUBLIC_ADSENSE_ID</code> for live ads)
          </div>
        </div>
      )}
    </aside>
  );
}
