import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { AdSlot } from "@/components/AdSlot";
import { RAGCostCalculatorClient } from "@/components/calculators/RAGCostCalculatorClient";
import { pricingData } from "@/lib/pricing";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://cloudtokencalc.com";

export function generateMetadata(): Metadata {
  const title =
    "RAG & Vector Database Cost Calculator — Embeddings, Pinecone, pgvector & LLM TCO";
  const description =
    "Estimate Year-1 RAG pipeline costs: one-time document embedding, sliding-window chunk overlap, monthly vector database storage (Pinecone, Qdrant, pgvector), and Top-K LLM synthesis.";
  const canonicalUrl = `${siteUrl}/rag-cost-calculator`;

  return {
    title,
    description,
    alternates: { canonical: "/rag-cost-calculator" },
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

const RAG_FAQS = [
  {
    q: "Why does LLM answer synthesis usually cost more than vector embeddings in RAG?",
    a: "Corpus indexing is primarily a one-time upfront event priced as low as $0.02 per 1M tokens (text-embedding-3-small or voyage-3-lite). By contrast, every user search retrieves Top-K chunks (often 2,500–4,000 prompt tokens) and invokes a generative LLM, multiplying recurring token spend across hundreds of thousands of monthly queries.",
  },
  {
    q: "How does sliding-window chunk overlap impact vector database bills?",
    a: "A 20% chunk overlap means consecutive chunks advance by only 80% of the chunk window, increasing both total embedded tokens and stored vector count by roughly 25%. Keeping overlap between 10% and 15% preserves cross-boundary context without inflating RAM or SSD storage.",
  },
  {
    q: "How do you calculate vector database storage footprint in GB?",
    a: "An uncompressed FP32 vector requires 4 bytes per dimension (e.g., 1,536 dimensions = 6,144 bytes). Adding ~512 bytes for document metadata/chunk payload and a 1.35× HNSW/IVF index overhead yields ~8.9 KB per vector—or roughly 8.5 GB per million 1,536-dimensional chunks.",
  },
  {
    q: "When should I pick serverless object-storage vector DBs over in-memory HNSW?",
    a: "In-memory HNSW clusters (such as Qdrant RAM nodes) deliver sub-10ms latency at high QPS, making them ideal for hot operational search. For multi-tenant SaaS apps storing 50M+ vectors where 95% of tenant namespaces sit idle at any moment, SSD/object-storage engines (Pinecone Serverless, turbopuffer) cut idle RAM bills by 70%–90%.",
  },
  {
    q: "Does reducing vector dimensions hurt retrieval recall?",
    a: "Modern Matryoshka-trained models like OpenAI text-embedding-3-large allow truncating 3,072 dimensions down to 1,024 or 512 dimensions with minimal NDCG@10 loss while cutting vector database memory and storage costs by 66% to 83%.",
  },
];

export default function RAGCostCalculatorPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "CloudTokenCalc RAG & Vector Database Cost Calculator",
      url: `${siteUrl}/rag-cost-calculator`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Estimate one-time document embedding fees, monthly managed vector database storage, and recurring Top-K LLM query costs for Retrieval-Augmented Generation.",
      dateModified: pricingData.lastUpdated,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: RAG_FAQS.map((f) => ({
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
          RAG &amp; Vector Database Cost Estimator
        </span>
      </nav>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            RAG &amp; Vector Database Cost Estimator
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Model one-time corpus embedding, managed vector database storage,
            and monthly Top-K LLM synthesis to forecast your true Year-1 RAG
            budget.
          </p>
        </div>
        <LastVerifiedBadge />
      </header>

      <div className="mt-6">
        <RAGCostCalculatorClient />
      </div>

      {/* Reserved AdSlot cleanly placed below results panel */}
      <div className="mt-10 border-t border-slate-200 pt-2 dark:border-slate-800">
        <AdSlot slotId="rag-calc-below-results" format="horizontal" />
      </div>

      {/* Structured Editorial Guide & Collapsible FAQs */}
      <article className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 text-sm leading-relaxed text-slate-700 lg:col-span-8 dark:text-slate-300">
          {/* (a) How the RAG cost formula works */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              How the RAG &amp; Vector Database Cost Formula Works
            </h2>
            <p className="mt-3">
              A production Retrieval-Augmented Generation (RAG) system combines
              three distinct billing meters: one-time corpus vectorization,
              continuous vector index storage, and per-query Top-K context
              synthesis. Given document length{" "}
              <code className="font-mono text-xs">doc_tokens</code>, chunk
              window <code className="font-mono text-xs">C</code>, and overlap
              ratio <code className="font-mono text-xs">O</code>:
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <div>
                chunks_per_doc = 1 + ceil((doc_tokens − C) ÷ (C × (1 − O)))
              </div>
              <div>
                indexing_cost = (docs × chunks_per_doc × C ÷ 1,000,000) ×
                embed_price_1M
              </div>
              <div>
                vector_gb = (total_vectors × (dims × 4 + 512) × 1.35) ÷ 1024³
              </div>
              <div className="border-t border-slate-200 pt-1.5 font-bold text-blue-700 dark:border-slate-800 dark:text-blue-400">
                year1_tco = indexing_cost + 12 × (vector_db_monthly +
                monthly_queries × query_llm_cost)
              </div>
            </div>
            <p className="mt-3">
              Notice how <code className="font-mono text-xs">Top-K × C</code>{" "}
              directly controls LLM input token volume on every search—doubling
              Top-K from 5 to 10 nearly doubles your monthly inference bill.
            </p>
          </section>

          {/* (b) Worked Example */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Worked Example: LegalTech Contract Search Startup
            </h2>
            <p className="mt-3">
              Suppose a B2B LegalTech SaaS indexes{" "}
              <strong>100,000 PDF contracts</strong> averaging{" "}
              <strong>6 pages (3,000 words / ~4,000 tokens)</strong> each, split
              into 512-token chunks with 15% overlap (9 chunks/doc ={" "}
              <strong>900,000 total vectors</strong>), serving{" "}
              <strong>120,000 attorney queries/month</strong> with Top-6
              retrieval:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Upfront Embedding (`text-embedding-3-small`):</strong>{" "}
                460.8M embedded tokens × $0.02/1M ={" "}
                <strong className="font-mono tabular-nums">$9.22</strong>{" "}
                one-time indexing fee.
              </li>
              <li>
                <strong>Managed Vector DB (Pinecone Serverless):</strong> 900K
                vectors (1,536d) occupy ~7.7 GB × $0.33/GB + 120K read units ≈{" "}
                <strong className="font-mono tabular-nums">$3.53/mo</strong>{" "}
                ($42.36/yr).
              </li>
              <li>
                <strong>Reader LLM (`GPT-4o` vs. `GPT-4o mini`):</strong> Each
                query injects 3,422 prompt tokens and outputs 400 tokens. On
                GPT-4o, 120K queries cost{" "}
                <strong className="font-mono tabular-nums">$1,506.60/mo</strong>{" "}
                ($18,079/yr); switching synthesis to GPT-4o mini drops recurring
                generation to{" "}
                <strong className="font-mono tabular-nums">$90.40/mo</strong>{" "}
                ($1,085/yr).
              </li>
            </ul>
          </section>

          {/* (c) 3 Actionable Ways to Cut RAG Costs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3 Actionable Ways to Reduce RAG Pipeline Spend
            </h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 marker:font-mono marker:font-bold marker:text-blue-600">
              <li>
                <strong>Add a Cross-Encoder Reranker to Trim Top-K:</strong>{" "}
                Retrieve Top-25 candidates cheaply from your vector store, use a
                fast reranker to score relevance, and pass only the{" "}
                <strong>Top-4 chunks</strong> to your frontier LLM—slashing
                reader prompt tokens by 50%–65% while improving answer accuracy.
              </li>
              <li>
                <strong>Enable Scalar (Int8) or Binary Quantization:</strong>{" "}
                Compressing FP32 vectors to Int8 cuts HNSW RAM requirements by
                75%, allowing multi-million-document indexes to fit on a single
                $25–$50/month Qdrant or pgvector node.
              </li>
              <li>
                <strong>Semantic-Cache Frequent User Questions:</strong>{" "}
                In customer-facing documentation bots, 20%–35% of questions
                repeat common troubleshooting intents. Caching verified answers
                by query embedding similarity bypasses the reader LLM completely.
              </li>
            </ol>
          </section>

          {/* (d) Collapsible FAQs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Frequently Asked Questions
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {RAG_FAQS.map((f) => (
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

        <aside className="h-fit space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Popular Cost Comparisons
            </h2>
            <ul className="mt-3 space-y-2 font-medium text-blue-600 dark:text-blue-400">
              <li>
                <Link
                  href="/compare/openai-vs-anthropic-api-cost"
                  className="hover:underline"
                >
                  OpenAI vs. Anthropic Reader LLM Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/gemini-vs-openai-api-cost"
                  className="hover:underline"
                >
                  Gemini 2.5 vs. OpenAI Long-Context Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/aws-s3-vs-cloudflare-r2-egress"
                  className="hover:underline"
                >
                  AWS S3 vs. Cloudflare R2 Corpus Storage →
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Calculation Assumptions
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4">
              <li>1 page = 500 words ≈ 667 tokens (1 word ≈ 1.33 tokens).</li>
              <li>
                Each search embeds ~60 query tokens and prepends ~350 system
                instruction tokens to Top-K retrieved chunks.
              </li>
              <li>
                Pricing verified{" "}
                <time
                  dateTime={pricingData.lastUpdated}
                  className="font-mono tabular-nums"
                >
                  {pricingData.lastUpdated}
                </time>
                .
              </li>
            </ul>
            <p className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              Also explore the{" "}
              <Link
                href="/llm-api-cost-calculator"
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                LLM API Cost Calculator
              </Link>{" "}
              and{" "}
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
