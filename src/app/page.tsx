import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileJson,
  HardDrive,
  Lock,
  Zap,
} from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { QuickLLMComparison } from "@/components/QuickLLMComparison";
import { AdSlot } from "@/components/AdSlot";
import { pricingData } from "@/lib/pricing";
import { COMPARISONS } from "@/lib/comparisons";
import { siteConfig } from "@/lib/site-config";

const CALCULATOR_CARDS = [
  {
    href: "/llm-api-cost-calculator",
    title: "LLM API Cost Calculator",
    badge: `${pricingData.llmModels.length} Models`,
    icon: Cpu,
    description:
      "Model per-request, per-1K, and monthly API spend across OpenAI, Anthropic, Google Gemini, DeepSeek, and hosted Meta Llama providers.",
    highlights: [
      "Prompt cache hit % & Batch API discounts",
      "Words / characters to token estimator",
      "Side-by-side input vs. output breakdown",
    ],
    sampleMetric: "GPT-4o, Claude 3.7, Gemini 2.5, DeepSeek-R1",
  },
  {
    href: "/rag-cost-calculator",
    title: "RAG & Embedding Cost Calculator",
    badge: `${pricingData.embeddingModels.length} Embedding APIs`,
    icon: Database,
    description:
      "Forecast one-time corpus indexing fees, recurring document ingestion, vector dimension RAM footprint, and retrieval-augmented LLM generation.",
    highlights: [
      "Chunk size & overlap overhead modeling",
      "OpenAI, Google, Cohere & Voyage embeddings",
      "Top-K retrieved context + answer synthesis bill",
    ],
    sampleMetric: "Indexing + Monthly Query TCO",
  },
  {
    href: "/cloud-egress-calculator",
    title: "Cloud Storage & Egress Calculator",
    badge: `${pricingData.cloudStorageProviders.length} Providers`,
    icon: HardDrive,
    description:
      "Compare storage $/GB-month, tiered outbound internet bandwidth, free egress allowances, and Class A/B request fees across object stores.",
    highlights: [
      "AWS S3, CloudFront, GCS & Azure Blob tiers",
      "Zero-egress Cloudflare R2 & Backblaze B2",
      "Automatic tiered bandwidth bracket math",
    ],
    sampleMetric: "S3 vs. R2 vs. B2 Savings",
  },
];

export function generateMetadata(): Metadata {
  const title = `${siteConfig.name} — Free AI, LLM Token & Cloud Egress Cost Calculator Hub`;
  const description =
    "Compare OpenAI, Anthropic Claude, Google Gemini, DeepSeek, and Llama API token pricing alongside RAG embedding budgets and AWS S3, Cloudflare R2, and Backblaze B2 egress costs.";

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: siteConfig.url,
    },
    openGraph: {
      title,
      description,
      url: siteConfig.url,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.name,
    url: siteConfig.url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free AI & Cloud API Cost Calculator Hub for LLM token pricing, RAG vector pipelines, and cloud storage egress.",
    dateModified: pricingData.lastUpdated,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LastVerifiedBadge />
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
            <FileJson className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            100% Transparent JSON Pricing Tables
          </span>
        </div>

        <div className="mt-6 max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15] dark:text-slate-50">
            Predictable Unit Economics for{" "}
            <span className="text-blue-600 dark:text-blue-400">
              AI Tokens, RAG Pipelines &amp; Cloud Egress
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {siteConfig.name} is a fast, zero-signup developer FinOps reference.
            Benchmark per-1M token rates, prompt caching discounts, vector
            embedding ingestion, and multi-terabyte cloud bandwidth tiers before
            shipping to production.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/llm-api-cost-calculator"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Calculate LLM API Costs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="#quick-compare"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Jump to Quick Comparison
          </Link>
        </div>

        {/* Trust Pillars */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-600 sm:grid-cols-3 dark:border-slate-800 dark:text-slate-400">
          <div className="flex items-start gap-2.5">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-slate-900 dark:text-slate-200">
                Real-World Pricing Nuances
              </strong>
              <p className="mt-0.5">
                Accounts for prompt cache hits, 50% Batch API discounts, chunk
                overlap, and tiered cloud bandwidth brackets.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-slate-900 dark:text-slate-200">
                Private Client-Side Math
              </strong>
              <p className="mt-0.5">
                Your internal traffic projections, DAU counts, and storage
                volumes never leave your browser.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-slate-900 dark:text-slate-200">
                Auditable Single Source of Truth
              </strong>
              <p className="mt-0.5">
                Powered by a structured, version-stamped pricing table covering{" "}
                <span className="font-mono tabular-nums">
                  {pricingData.llmModels.length +
                    pricingData.embeddingModels.length +
                    pricingData.cloudStorageProviders.length}
                </span>{" "}
                production SKUs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Horizontal AdSlot (Zero-CLS) */}
      <AdSlot slotId="home-top-leaderboard" format="horizontal" />

      {/* Calculator Cards Grid */}
      <section aria-labelledby="calculators-heading" className="mt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="calculators-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100"
            >
              Cost Calculators &amp; Architecture Estimators
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select a specialized FinOps calculator to model exact workload
              parameters.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {CALCULATOR_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-600 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-800 dark:text-blue-400 dark:group-hover:border-blue-800 dark:group-hover:bg-blue-950/60">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {card.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {card.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {card.sampleMetric}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-600 transition-transform group-hover:translate-x-0.5 dark:text-blue-400">
                    Open
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Preview LLM Cost Comparison Widget */}
      <div className="mt-12">
        <QuickLLMComparison />
      </div>

      {/* Head-to-Head Programmatic Comparison Benchmarks */}
      <section aria-labelledby="comparisons-heading" className="mt-12">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="comparisons-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100"
            >
              Head-to-Head Provider Cost Benchmarks
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pre-filtered side-by-side calculators, token &amp; bandwidth
              tables, and architectural verdicts.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARISONS.map((comp) => (
            <Link
              key={comp.slug}
              href={`/compare/${comp.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
            >
              <div>
                <span className="inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {comp.kind === "llm" ? "LLM API" : "Cloud Egress"}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                  {comp.shortLabel}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {comp.subtitle}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Compare costs
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom AdSlot */}
      <div className="mt-10">
        <AdSlot slotId="home-bottom-leaderboard" format="horizontal" />
      </div>
    </div>
  );
}
