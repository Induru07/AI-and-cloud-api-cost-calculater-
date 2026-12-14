import Link from "next/link";
import { Calculator } from "lucide-react";
import { pricingData } from "@/lib/pricing";
import { COMPARISONS } from "@/lib/comparisons";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-slate-900 dark:text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white">
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold tracking-tight">
                CloudTokenCalc
              </span>
            </Link>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Free, open-reference AI &amp; Cloud API cost calculators for
              engineering leaders, SaaS founders, and FinOps teams. All token
              and bandwidth estimates run 100% client-side with zero telemetry
              on your workload inputs.
            </p>
            <p className="mt-3 font-mono text-[11px] text-slate-500 dark:text-slate-500">
              Dataset revision:{" "}
              <time
                dateTime={pricingData.lastUpdated}
                className="font-semibold text-slate-700 tabular-nums dark:text-slate-300"
              >
                {pricingData.lastUpdated}
              </time>{" "}
              • Source: <code>/src/data/pricing.json</code>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Calculators
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  href="/llm-api-cost-calculator"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  LLM API Cost Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/rag-cost-calculator"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  RAG &amp; Vector DB Estimator
                </Link>
              </li>
              <li>
                <Link
                  href="/cloud-egress-calculator"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  Cloud Storage &amp; Egress Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Comparisons
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {COMPARISONS.slice(0, 6).map((comp) => (
                <li key={comp.slug}>
                  <Link
                    href={`/compare/${comp.slug}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {comp.shortLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Methodology &amp; Notes
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>1M tokens ≈ 750,000 English words</li>
              <li>1 token ≈ 4 UTF-8 characters</li>
              <li>Cloud tiers in binary GiB / decimal GB per vendor docs</li>
              <li>Verify enterprise volume commits directly with vendors</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800/80 dark:text-slate-500">
          <p>
            © {new Date().getFullYear()} CloudTokenCalc. Independent FinOps
            reference — not affiliated with OpenAI, Anthropic, Google, AWS, or
            Cloudflare.
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            {pricingData.llmModels.length} LLMs •{" "}
            {pricingData.embeddingModels.length} Embeddings •{" "}
            {pricingData.cloudStorageProviders.length} Cloud Tiers
          </p>
        </div>
      </div>
    </footer>
  );
}
