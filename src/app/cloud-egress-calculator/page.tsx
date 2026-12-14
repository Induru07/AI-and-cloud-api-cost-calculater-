import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { AdSlot } from "@/components/AdSlot";
import { CloudEgressCalculatorClient } from "@/components/calculators/CloudEgressCalculatorClient";
import { pricingData } from "@/lib/pricing";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://cloudtokencalc.com";

export function generateMetadata(): Metadata {
  const title =
    "Cloud Storage & Bandwidth Egress Calculator — AWS S3, CloudFront, GCS, Azure vs Cloudflare R2 & B2";
  const description =
    "Compare monthly and annual object storage and outbound internet egress costs across AWS S3, AWS CloudFront, Google Cloud Storage, Azure Blob, Cloudflare R2 ($0 egress), and Backblaze B2.";
  const canonicalUrl = `${siteUrl}/cloud-egress-calculator`;

  return {
    title,
    description,
    alternates: { canonical: "/cloud-egress-calculator" },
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

const EGRESS_FAQS = [
  {
    q: "Why do AWS S3, Google Cloud Storage, and Azure Blob cost so much at high bandwidth?",
    a: "Hyperscalers price raw disk storage cheaply ($0.018–$0.023/GB-month) but meter outbound internet transfer at $0.08–$0.12/GB. Once monthly outbound transfer exceeds 1× your stored volume, bandwidth fees typically represent 75% to 90% of the total invoice.",
  },
  {
    q: "How does Cloudflare R2 charge $0.00/GB for outbound internet egress?",
    a: "Cloudflare R2 serves objects directly across Cloudflare's global edge peering network without metering outbound bandwidth. You pay strictly for average monthly storage ($0.015/GB-month above 10 GB free) and Class A ($4.50/1M) or Class B ($0.36/1M) API operations.",
  },
  {
    q: "When is Backblaze B2 cheaper than Cloudflare R2?",
    a: "Backblaze B2 charges $0.006/GB-month for storage (60% cheaper than R2) and includes free monthly egress up to 3× your stored data—or 100% free egress when routed through Cloudflare CDN or Fastly via the Bandwidth Alliance. For large archives or egress-to-storage ratios under 3:1, B2 wins on total cost.",
  },
  {
    q: "Does putting Amazon CloudFront in front of S3 reduce AWS egress costs?",
    a: "Yes. Origin fetches from S3 to CloudFront cost $0.00/GB, CloudFront includes a 1 TB/month Always-Free outbound tier, and North America/Europe bandwidth rates start slightly lower ($0.085/GB vs. $0.09/GB) while caching repeated asset downloads at the edge.",
  },
  {
    q: "Are there hidden costs when migrating from S3 to zero-egress storage?",
    a: "Plan for a one-time outbound egress charge from your incumbent cloud when copying existing objects out—unless you use lazy on-demand migration (copying objects to R2/B2 as users request them naturally). Also check Class A PUT request volume if your workload writes millions of tiny <4 KB files.",
  },
];

export default function CloudEgressCalculatorPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "CloudTokenCalc Cloud Storage & Bandwidth Egress Calculator",
      url: `${siteUrl}/cloud-egress-calculator`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Compare monthly and annual cloud object storage, tiered outbound bandwidth egress, and Class A/B API request bills across AWS S3, CloudFront, GCS, Azure Blob, Cloudflare R2, and Backblaze B2.",
      dateModified: pricingData.lastUpdated,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: EGRESS_FAQS.map((f) => ({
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
          Cloud Storage &amp; Bandwidth Egress Calculator
        </span>
      </nav>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            Cloud Storage &amp; Bandwidth Egress Calculator
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Compare monthly and annual bills across AWS S3, CloudFront, Google
            Cloud Storage, Azure Blob, Cloudflare R2 ($0 egress), and Backblaze
            B2—and quantify your exact annual zero-egress savings.
          </p>
        </div>
        <LastVerifiedBadge />
      </header>

      <div className="mt-6">
        <CloudEgressCalculatorClient />
      </div>

      {/* Reserved AdSlot cleanly positioned below results panel */}
      <div className="mt-10 border-t border-slate-200 pt-2 dark:border-slate-800">
        <AdSlot slotId="cloud-egress-below-results" format="horizontal" />
      </div>

      {/* Structured Editorial Guide & Collapsible FAQs */}
      <article className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 text-sm leading-relaxed text-slate-700 lg:col-span-8 dark:text-slate-300">
          {/* (a) How the cloud egress formula works */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              How the Cloud Storage &amp; Egress Cost Formula Works
            </h2>
            <p className="mt-3">
              Object storage invoices combine three monthly components: average
              stored gigabytes, marginal-bracket internet egress gigabytes
              (after deducting free monthly allowances), and Class A (mutating{" "}
              <code className="font-mono text-xs">PUT/LIST</code>) plus Class B
              (read <code className="font-mono text-xs">GET/HEAD</code>)
              operations:
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <div>
                storage_cost = max(0, stored_gb − free_storage_gb) ×
                price_per_gb_month
              </div>
              <div>
                billable_egress = max(0, egress_gb − max(free_egress_gb,
                stored_gb × free_mult))
              </div>
              <div>
                egress_cost = Σ (gb_in_bracket_i × bracket_rate_i)
              </div>
              <div>
                ops_cost = (writes ÷ 10,000) × class_a_rate + (reads ÷ 10,000) ×
                class_b_rate
              </div>
              <div className="border-t border-slate-200 pt-1.5 font-bold text-blue-700 dark:border-slate-800 dark:text-blue-400">
                annual_total = 12 × (storage_cost + egress_cost + ops_cost)
              </div>
            </div>
            <p className="mt-3">
              Because hyperscaler egress starts around $0.087–$0.12/GB—nearly{" "}
              <strong>4× to 6× the cost of storing that gigabyte for a month</strong>—any
              application with frequent downloads is overwhelmingly egress-bound.
            </p>
          </section>

          {/* (b) Realistic SaaS worked example */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Worked Example: SaaS Video &amp; AI Asset Hosting Startup
            </h2>
            <p className="mt-3">
              Imagine a collaborative design &amp; AI video SaaS storing{" "}
              <strong>5 TB (5,120 GB)</strong> of rendered assets that customers
              download and stream at <strong>20 TB (20,480 GB) per month</strong>,
              with 500,000 uploads and 15M asset reads monthly:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Amazon S3 Standard (Direct Egress):</strong> $117.76
                storage + $1,785.15 tiered egress + $8.50 requests ={" "}
                <strong className="font-mono tabular-nums">$1,911.41/mo</strong>{" "}
                ($22,936.92/yr).
              </li>
              <li>
                <strong>Backblaze B2 (3× Free Egress Allowance):</strong> 15 TB
                of egress is free (3 × 5 TB stored); the remaining 5,120 GB
                bills at $0.01/GB ($51.20) + $30.66 storage + $6.00 reads ={" "}
                <strong className="font-mono tabular-nums">$87.86/mo</strong>{" "}
                ($1,054.32/yr).
              </li>
              <li>
                <strong>Cloudflare R2 ($0 Egress):</strong> $76.65 storage +
                $0.00 egress + $7.65 operations ={" "}
                <strong className="font-mono tabular-nums">$84.30/mo</strong>{" "}
                ($1,011.60/yr)—an immediate{" "}
                <strong>$21,925/year (95.6%) infrastructure saving</strong> vs.
                direct S3.
              </li>
            </ul>
          </section>

          {/* (c) 3 Actionable Ways to Cut Cloud Egress Costs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3 Actionable Ways to Slash Cloud Egress Bills
            </h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 marker:font-mono marker:font-bold marker:text-blue-600">
              <li>
                <strong>Move Public Assets to S3-Compatible Zero-Egress Buckets:</strong>{" "}
                Point your AWS SDK v3 client at Cloudflare R2 or Backblaze B2 +
                Cloudflare CDN for user-facing downloads, model weights, and
                public datasets while keeping compute inside AWS/GCP.
              </li>
              <li>
                <strong>Enforce Immutable Cache-Control &amp; Modern Codecs:</strong>{" "}
                Serving AVIF/WebP images and Zstandard-compressed bundles with{" "}
                <code className="font-mono text-xs">
                  Cache-Control: public, max-age=31536000, immutable
                </code>{" "}
                cuts origin byte transfer by 40%–70%.
              </li>
              <li>
                <strong>Eliminate Cross-AZ &amp; NAT Gateway Hairpins:</strong>{" "}
                Inside AWS or GCP, attach free Gateway VPC Endpoints for S3/GCS
                so private compute nodes never pull object data through metered
                $0.045/GB NAT Gateways.
              </li>
            </ol>
          </section>

          {/* (d) Collapsible FAQs */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Frequently Asked Questions
            </h2>
            <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {EGRESS_FAQS.map((f) => (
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
              Head-to-Head Cloud Storage Comparisons
            </h2>
            <ul className="mt-3 space-y-2 font-medium text-blue-600 dark:text-blue-400">
              <li>
                <Link
                  href="/compare/aws-s3-vs-cloudflare-r2-egress"
                  className="hover:underline"
                >
                  AWS S3 vs. Cloudflare R2 Egress Cost →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/aws-s3-vs-backblaze-b2-cost"
                  className="hover:underline"
                >
                  AWS S3 vs. Backblaze B2 Storage &amp; Egress →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/cloudflare-r2-vs-backblaze-b2-cost"
                  className="hover:underline"
                >
                  Cloudflare R2 vs. Backblaze B2 TCO →
                </Link>
              </li>
              <li>
                <Link
                  href="/compare/google-cloud-storage-vs-cloudflare-r2-egress"
                  className="hover:underline"
                >
                  Google Cloud Storage vs. Cloudflare R2 →
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Tiered Pricing Methodology
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4">
              <li>
                1 TB = 1,024 GB. Switching between GB and TB converts your exact
                volume automatically.
              </li>
              <li>
                Progressive bandwidth brackets and free monthly allowances (100
                GB AWS/GCS/Azure, 1 TB CloudFront, 3× stored data on Backblaze
                B2) are applied tier-by-tier.
              </li>
              <li>
                Rates verified{" "}
                <time
                  dateTime={pricingData.lastUpdated}
                  className="font-mono tabular-nums"
                >
                  {pricingData.lastUpdated}
                </time>{" "}
                from <code className="font-mono">pricing.json</code>.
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
                href="/rag-cost-calculator"
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                RAG &amp; Vector DB Estimator
              </Link>
              .
            </p>
          </div>
        </aside>
      </article>
    </div>
  );
}
