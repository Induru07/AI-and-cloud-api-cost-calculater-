import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { AdSlot } from "@/components/AdSlot";
import { LLMCostCalculatorClient } from "@/components/calculators/LLMCostCalculatorClient";
import { pricingData } from "@/lib/pricing";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://cloudtokencalc.com";

export function generateMetadata(): Metadata {
  const title =
    "LLM API Cost Calculator — Compare OpenAI, Claude, Gemini & DeepSeek Pricing";
  const description =
    "Free LLM API token cost calculator. Forecast per-1,000 request, monthly, and annual spend across OpenAI GPT-4o, Anthropic Claude 3.7, Google Gemini 2.5, DeepSeek-R1, and Llama 3.3 with prompt caching and Batch API discounts.";
  const canonicalUrl = `${siteUrl}/llm-api-cost-calculator`;

  return {
    title,
    description,
    alternates: { canonical: "/llm-api-cost-calculator" },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "CloudTokenCalc",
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

const LLM_FAQS = [
  {
    q: "How are input and output tokens billed differently by LLM APIs?",
    a: "Every major LLM vendor meters input (prompt) tokens and output (completion) tokens independently per 1,000,000 tokens. Generating output tokens is memory-bandwidth bound during autoregressive decoding, so output tokens typically cost 3× to 5× more than input tokens—for example, GPT-4o charges $2.50/1M input tokens versus $10.00/1M output tokens.",
  },
  {
    q: "How much does prompt caching actually reduce monthly API bills?",
    a: "When requests share an identical static prefix (system instructions, few-shot examples, tool schemas, or long documents), cached input tokens receive steep discounts: 50% off on OpenAI GPT-4o, 75% off on GPT-4.1 and Gemini 2.5, and 90% off cache reads on Anthropic Claude 3.7 Sonnet and 3.5 Haiku.",
  },
  {
    q: "Can I combine prompt caching with the 50% Batch API discount?",
    a: "Asynchronous Batch APIs process non-urgent workloads within a 24-hour window at roughly 50% off standard input and output list prices. Because batch jobs run offline across shifting GPU clusters, real-time KV prompt cache hits generally do not stack multiplicatively on top of batch discounts; our calculator applies whichever input rate is lower.",
  },
  {
    q: "Do reasoning models like OpenAI o3-mini or DeepSeek-R1 charge for hidden thinking tokens?",
    a: "Yes. Chain-of-thought reasoning models generate internal thinking tokens before emitting the final visible answer, and providers bill all reasoning tokens at the model's output token rate. Budget 2× to 4× higher output token counts when benchmarking reasoning models against standard chat models.",
  },
  {
    q: "How accurate is the 4-characters-per-token rule of thumb?",
    a: "For English prose and JSON payloads, 1 token averages ~4 UTF-8 characters or ~0.75 words (1,000 tokens ≈ 750 words). Dense source code, Base64 strings, or non-Latin scripts tokenize at fewer characters per token, so real tokenizers (tiktoken, SentencePiece) can vary by ±15%.",
  },
];

export default function LLMCostCalculatorPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "CloudTokenCalc LLM API Cost Calculator",
      url: `${siteUrl}/llm-api-cost-calculator`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Interactive LLM API cost calculator comparing OpenAI, Anthropic, Google Gemini, DeepSeek, and Meta Llama token pricing with prompt caching and batch discounts.",
      dateModified: pricingData.lastUpdated,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: LLM_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="hover:text-slate-900 dark:hover:text-slate-200"
        >
          CloudTokenCalc
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-slate-900 dark:text-slate-200"
        >
          LLM API Cost Calculator
        </span>
      </nav>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            LLM API Cost Calculator
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Compare {pricingData.llmModels.length} production models across
            OpenAI, Anthropic, Google Gemini, DeepSeek, and hosted Llama. Tune
            input/output tokens, request volume, prompt cache hit rates, and
            Batch API discounts.
          </p>
        </div>
        <LastVerifiedBadge />
      </header>

      <div className="mt-6">
        <LLMCostCalculatorClient />
      </div>

      {/* Single reserved AdSlot isolated between results and editorial guide */}
      <div className="mt-10 border-t border-slate-200 pt-2 dark:border-slate-800">
        <AdSlot slotId="llm-calc-results-guide" format="horizontal" />
      </div>

      {/* Structured Editorial Guide & Collapsible FAQs */}
      <article className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 text-sm leading-relaxed text-slate-700 lg:col-span-8 dark:text-slate-300">
          {/* (a) How the cost formula works */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              How the LLM API Cost Formula Works
            </h2>
            <p className="mt-3">
              Commercial LLM providers meter text inference per{" "}
              <strong>1,000,000 tokens</strong>, splitting every API call into
              fresh uncached input tokens, cache-hit input tokens, and generated
              completion tokens. When asynchronous Batch processing is enabled,
              a batch multiplier (typically <code className="font-mono">0.50</code>)
              discounts standard per-token rates:
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <div>
                fresh_in_cost = (in_tokens × (1 − cache_rate) ÷ 1,000,000) ×
                price_in_1M × batch_mult
              </div>
              <div>
                cached_in_cost = (in_tokens × cache_rate ÷ 1,000,000) ×
                price_cached_1M
              </div>
              <div>
                output_cost = (out_tokens ÷ 1,000,000) × price_out_1M ×
                batch_mult
              </div>
              <div className="border-t border-slate-200 pt-1.5 font-bold text-blue-700 dark:border-slate-800 dark:text-blue-400">
                monthly_total = monthly_requests × (fresh_in_cost +
                cached_in_cost + output_cost)
              </div>
            </div>
            <p className="mt-3">
              Because output decoding is 3× to 5× more expensive per token than
              prompt prefill, verbose JSON schemas or unbounded chain-of-thought
              completions quickly dominate total spend.
            </p>
          </section>

          {/* (b) Realistic SaaS worked example */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Worked Example: B2B SaaS Customer Support Copilot
            </h2>
            <p className="mt-3">
              Consider a Series A SaaS helpdesk startup handling{" "}
              <strong>150,000 ticket drafts per month</strong> (5,000/day). Each
              call sends a 1,600-token system prompt + policy rubric alongside
              800 tokens of customer thread context (
              <strong>2,400 input tokens</strong> total) and writes a{" "}
              <strong>400-token reply</strong>:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Unoptimized on Claude 3.7 Sonnet ($3 / $15):</strong>{" "}
                360M input tokens ($1,080) + 60M output tokens ($900) ={" "}
                <strong className="font-mono tabular-nums">$1,980.00/mo</strong>{" "}
                ($23,760/yr).
              </li>
              <li>
                <strong>With 65% Prompt Cache Hits on static rubric:</strong>{" "}
                234M tokens drop from $3.00 to $0.30/1M, cutting input spend to
                $448.20 and lowering the monthly bill to{" "}
                <strong className="font-mono tabular-nums">$1,348.20/mo</strong>{" "}
                (32% instant savings, zero quality change).
              </li>
              <li>
                <strong>Tiered Routing (80% Gemini 2.5 Flash, 20% Sonnet):</strong>{" "}
                Routing routine tier-1 tickets to Gemini 2.5 Flash ($0.15 /
                $0.60) drops blended monthly spend to{" "}
                <strong className="font-mono tabular-nums">$342.84/mo</strong>—saving
                over <strong>$19,600 annually</strong>.
              </li>
            </ul>
          </section>

          {/* (c) 3 actionable ways to cut API costs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3 Actionable Ways to Cut Your LLM API Bill
            </h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 marker:font-mono marker:font-bold marker:text-blue-600">
              <li>
                <strong>Structure Prompts for Prefix Cache Alignment:</strong>{" "}
                Place immutable instructions, tool definitions, and shared
                context at the very beginning of the message array, and append
                dynamic user timestamps or queries last so KV-cache prefixes
                stay 100% deterministic.
              </li>
              <li>
                <strong>Deploy Small-to-Frontier Model Cascading:</strong>{" "}
                Use lightweight models (<code className="font-mono text-xs">GPT-4o mini</code>,{" "}
                <code className="font-mono text-xs">Gemini 2.5 Flash</code>, or{" "}
                <code className="font-mono text-xs">DeepSeek-V3</code>) for
                intent routing, PII redaction, and extraction, escalating to
                frontier reasoning models only on low-confidence scores.
              </li>
              <li>
                <strong>Shift Offline Pipelines to Batch Endpoints:</strong>{" "}
                Move nightly CRM enrichment, evaluation suites, and document
                tagging off synchronous endpoints onto 24-hour Batch APIs to
                capture an immediate 50% discount across both input and output
                tokens.
              </li>
            </ol>
          </section>

          {/* (d) 4–5 Collapsible FAQs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Frequently Asked Questions
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {LLM_FAQS.map((f) => (
                <details
                  key={f.q}
                  className="group px-4 py-3.5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-slate-900 dark:text-slate-100">
                    {f.q}
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 text-slate-600 dark:text-slate-400">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Head-to-Head Comparisons & Methodology */}
        <aside className="h-fit space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Head-to-Head Provider Benchmarks
            </h2>
            <p className="mt-1">
              Pre-filtered calculators &amp; architectural verdicts:
            </p>
            <ul className="mt-3 space-y-2 font-medium text-blue-600 dark:text-blue-400">
              <li>
                <Link
                  href="/compare/openai-vs-anthropic-api-cost"
                  className="hover:underline"
                >
                  OpenAI vs. Anthropic Claude API Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/gemini-vs-openai-api-cost"
                  className="hover:underline"
                >
                  Google Gemini vs. OpenAI API Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/deepseek-vs-openai-api-cost"
                  className="hover:underline"
                >
                  DeepSeek &amp; Llama vs. OpenAI Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/anthropic-vs-gemini-api-cost"
                  className="hover:underline"
                >
                  Anthropic Claude vs. Google Gemini Cost →
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Methodology &amp; Related Tools
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4">
              <li>
                Rates reflect official public pay-as-you-go tiers in{" "}
                <code className="font-mono">pricing.json</code>, verified{" "}
                <time
                  dateTime={pricingData.lastUpdated}
                  className="font-mono tabular-nums"
                >
                  {pricingData.lastUpdated}
                </time>
                .
              </li>
              <li>
                Monthly totals assume a 30-day billing cycle; annual = monthly ×
                12.
              </li>
              <li>
                Provisioned throughput (PTU) and enterprise commit discounts are
                excluded.
              </li>
            </ul>
            <p className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              Building retrieval pipelines? Estimate embeddings &amp; vector RAM
              in the{" "}
              <Link
                href="/rag-cost-calculator"
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                RAG Cost Calculator
              </Link>{" "}
              or storage transfer in the{" "}
              <Link
                href="/cloud-egress-calculator"
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Cloud Egress Calculator
              </Link>
              .
            </p>
          </div>
        </aside>
      </article>
    </div>
  );
}
