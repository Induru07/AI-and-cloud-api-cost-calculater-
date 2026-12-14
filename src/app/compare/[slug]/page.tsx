import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Scale } from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { AdSlot } from "@/components/AdSlot";
import { LLMCostCalculatorClient } from "@/components/calculators/LLMCostCalculatorClient";
import { CloudEgressCalculatorClient } from "@/components/calculators/CloudEgressCalculatorClient";
import {
  buildHeadToHeadRows,
  COMPARISONS,
  getComparisonBySlug,
} from "@/lib/comparisons";
import { pricingData } from "@/lib/pricing";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://cloudtokencalc.com";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getComparisonBySlug(slug);
  if (!spec) {
    return { title: "Comparison Not Found" };
  }

  const canonicalPath = `/compare/${spec.slug}`;
  return {
    title: spec.metaTitle,
    description: spec.metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: spec.metaTitle,
      description: spec.metaDescription,
      url: `${siteUrl}${canonicalPath}`,
      siteName: "CloudTokenCalc",
      type: "article",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: spec.metaTitle,
      description: spec.metaDescription,
    },
  };
}

export default async function ComparisonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getComparisonBySlug(slug);
  if (!spec) notFound();

  const rows = buildHeadToHeadRows(spec);
  const siblingComparisons = COMPARISONS.filter((c) => c.slug !== spec.slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: spec.h1,
      url: `${siteUrl}/compare/${spec.slug}`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description: spec.metaDescription,
      dateModified: pricingData.lastUpdated,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: spec.faqs.map((f) => ({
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

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="hover:text-slate-900 dark:hover:text-slate-200"
        >
          CloudTokenCalc
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={
            spec.kind === "llm"
              ? "/llm-api-cost-calculator"
              : "/cloud-egress-calculator"
          }
          className="hover:text-slate-900 dark:hover:text-slate-200"
        >
          {spec.kind === "llm" ? "LLM API Pricing" : "Cloud Egress Pricing"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-slate-900 dark:text-slate-200"
        >
          {spec.shortLabel}
        </span>
      </nav>

      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Head-to-Head FinOps Benchmark
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {spec.h1}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            {spec.subtitle}
          </p>
        </div>
        <LastVerifiedBadge />
      </header>

      {/* Pre-Filtered Interactive Calculator */}
      <section aria-label="Pre-filtered interactive cost calculator" className="mt-6">
        {spec.kind === "llm" ? (
          <LLMCostCalculatorClient initialGroups={spec.groups} />
        ) : (
          <CloudEgressCalculatorClient
            initialProviderIds={spec.providerIds}
            initialBaselineId={spec.baselineId}
          />
        )}
      </section>

      {/* Reserved AdSlot isolated below calculator results */}
      <div className="mt-10 border-t border-slate-200 pt-2 dark:border-slate-800">
        <AdSlot slotId={`compare-${spec.slug}`} format="horizontal" />
      </div>

      {/* Head-to-Head Breakdown Table & Use-Case Verdict */}
      <article className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Head-to-Head Matrix */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Head-to-Head Pricing &amp; Spec Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Computed directly from <code className="font-mono">/src/data/pricing.json</code>{" "}
                (verified {pricingData.lastUpdated}).
              </p>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label={`${spec.shortLabel} head-to-head breakdown table`}
              className="overflow-x-auto"
            >
              <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-5 py-3">
                      Benchmark Dimension
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {spec.sideAName}
                    </th>
                    <th scope="col" className="px-5 py-3">
                      {spec.sideBName}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                  {rows.map((row) => (
                    <tr
                      key={row.metric}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <th
                        scope="row"
                        className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200"
                      >
                        {row.metric}
                      </th>
                      <td
                        className={`px-4 py-3 font-mono tabular-nums ${
                          row.advantage === "A"
                            ? "font-bold text-emerald-700 dark:text-emerald-400"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {row.sideA}
                      </td>
                      <td
                        className={`px-5 py-3 font-mono tabular-nums ${
                          row.advantage === "B"
                            ? "font-bold text-emerald-700 dark:text-emerald-400"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {row.sideB}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Engineering & FinOps Verdict */}
          <section className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Executive Cost &amp; Architecture Verdict
            </h2>
            <p>{spec.verdictSummary}</p>

            <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  When to Choose {spec.sideAName.split(" (")[0]}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {spec.whenChooseA.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  When to Choose {spec.sideBName.split(" (")[0]}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {spec.whenChooseB.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-slate-800 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-slate-200">
              <strong className="font-bold text-blue-800 dark:text-blue-300">
                Production Architecture Takeaway:{" "}
              </strong>
              {spec.architecturalTakeaway}
            </div>
          </section>

          {/* Collapsible FAQs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Frequently Asked Questions: {spec.shortLabel}
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white text-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {spec.faqs.map((f) => (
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
                  <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-400">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Links to Other Programmatic Comparisons */}
        <aside className="h-fit space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              More Head-to-Head Comparisons
            </h2>
            <ul className="mt-3 space-y-2.5">
              {siblingComparisons.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/compare/${item.slug}`}
                    className="group flex items-center justify-between rounded-md border border-slate-200/80 px-3 py-2 font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                  >
                    <span>{item.shortLabel}</span>
                    <ChevronRight
                      className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Full Multi-Vendor Calculators
            </h2>
            <p className="mt-1.5 leading-relaxed">
              Want to enable every provider simultaneously or model full RAG
              vector indexing?
            </p>
            <ul className="mt-3 space-y-2 font-medium text-blue-600 dark:text-blue-400">
              <li>
                <Link href="/llm-api-cost-calculator" className="hover:underline">
                  All {pricingData.llmModels.length} LLM Models Calculator →
                </Link>
              </li>
              <li>
                <Link href="/rag-cost-calculator" className="hover:underline">
                  RAG &amp; Vector DB Year-1 Estimator →
                </Link>
              </li>
              <li>
                <Link href="/cloud-egress-calculator" className="hover:underline">
                  All {pricingData.cloudStorageProviders.length} Cloud Storage
                  Providers →
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </article>
    </div>
  );
}
