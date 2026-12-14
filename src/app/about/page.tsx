import type { Metadata } from "next";
import Link from "next/link";
import {
  Calculator,
  ChevronRight,
  Code2,
  Lock,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { pricingData } from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";

export function generateMetadata(): Metadata {
  const title = `About ${siteConfig.name} — Independent AI & Cloud FinOps Hub`;
  const description = `Learn about ${siteConfig.name}'s mission to give developers, SaaS founders, and cloud architects transparent, zero-signup unit-economics calculators for LLM APIs, RAG vector pipelines, and cloud egress.`;
  const canonicalUrl = `${siteConfig.url}/about`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
    },
  };
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="hover:text-slate-900 dark:hover:text-slate-200"
        >
          {siteConfig.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-slate-900 dark:text-slate-200"
        >
          About
        </span>
      </nav>

      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            Our Mission
          </span>
          <LastVerifiedBadge />
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          About {siteConfig.name}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Transparent, engineering-grade AI token and cloud bandwidth cost
          estimators built for developers, SaaS founders, and FinOps architects.
        </p>
      </header>

      <article className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Why We Built {siteConfig.name}
          </h2>
          <p>
            Modern software teams rarely struggle to ship an AI prototype—they
            struggle to forecast unit economics once that prototype scales from
            100 test calls to 5 million monthly production requests. Vendor
            pricing pages split costs across input tokens, output decoding
            tokens, KV-cache write/read tiers, 24-hour asynchronous batch
            queues, embedding dimensions, vector RAM overhead, and progressive
            multi-terabyte internet egress brackets.
          </p>
          <p>
            <strong>{siteConfig.name}</strong> consolidates those fragmented
            rate cards into a single, fast, vendor-neutral workspace. Instead of
            forcing engineers to build brittle spreadsheets every time a model
            price drops, we maintain a structured, version-stamped pricing
            dataset covering{" "}
            <span className="font-mono font-semibold tabular-nums">
              {pricingData.llmModels.length}
            </span>{" "}
            LLM APIs,{" "}
            <span className="font-mono font-semibold tabular-nums">
              {pricingData.embeddingModels.length}
            </span>{" "}
            embedding models,{" "}
            <span className="font-mono font-semibold tabular-nums">
              {pricingData.vectorDbTiers.length}
            </span>{" "}
            managed vector database tiers, and{" "}
            <span className="font-mono font-semibold tabular-nums">
              {pricingData.cloudStorageProviders.length}
            </span>{" "}
            cloud object storage providers.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <Scale
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              100% Vendor-Neutral
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              We are an independent reference hub—not affiliated with or
              sponsored by OpenAI, Anthropic, Google, DeepSeek, AWS, Microsoft,
              Cloudflare, or Backblaze. Every ranking sorts strictly by your
              calculated workload math.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <Lock
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              Zero-Telemetry Workload Privacy
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              All calculations, sample prompt token estimations, shareable URL
              parameters, and CSV exports run entirely inside your browser. Your
              confidential traffic forecasts and pasted prompts are never sent
              to an external backend.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <Code2
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              Built for Real Production Nuances
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              We model the levers that actually move enterprise FinOps bills:
              prefix cache hit ratios, asynchronous Batch APIs, RAG chunk
              overlap, HNSW vector memory, and free-egress multipliers.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <ShieldCheck
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              Auditable Methodology
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Every formula, tokenization heuristic, and assumption is documented
              openly on our{" "}
              <Link
                href="/methodology"
                className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Methodology
              </Link>{" "}
              page so finance and engineering teams can validate every line
              item.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Explore Our Core FinOps Tools
          </h2>
          <ul className="mt-3 space-y-2 text-xs font-medium text-blue-600 dark:text-blue-400">
            <li>
              <Link href="/llm-api-cost-calculator" className="hover:underline">
                LLM API Token &amp; Batch Cost Calculator →
              </Link>
            </li>
            <li>
              <Link href="/rag-cost-calculator" className="hover:underline">
                RAG &amp; Vector Database Year-1 Cost Estimator →
              </Link>
            </li>
            <li>
              <Link href="/cloud-egress-calculator" className="hover:underline">
                Cloud Object Storage &amp; Bandwidth Egress Calculator →
              </Link>
            </li>
          </ul>
          <p className="mt-4 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            Spotted a recent vendor price cut or new flagship model release? Let
            us know via our{" "}
            <Link
              href="/contact"
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Contact &amp; Pricing Report
            </Link>{" "}
            page.
          </p>
        </section>
      </article>
    </div>
  );
}
