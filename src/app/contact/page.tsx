import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Clock, Mail, MessageSquareWarning } from "lucide-react";
import { LastVerifiedBadge } from "@/components/LastVerifiedBadge";
import { PricingReportForm } from "@/components/PricingReportForm";
import { siteConfig } from "@/lib/site-config";

export function generateMetadata(): Metadata {
  const title = "Contact Us & Report Outdated API Pricing";
  const description = `Contact the ${siteConfig.name} team, request new LLM or cloud storage providers, or report outdated token and bandwidth rates.`;
  const canonicalUrl = `${siteConfig.url}/contact`;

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

export default function ContactPage() {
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
          Contact
        </span>
      </nav>

      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
            Maintainer Desk
          </span>
          <LastVerifiedBadge />
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Contact &amp; Pricing Corrections
        </h1>
        <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Help us keep {siteConfig.name} accurate. Report a vendor price drop,
          suggest a new model SKU, or reach out with general inquiries.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Mail
              className="h-4 w-4 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
            Direct Email Contact
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            For pricing updates, new model requests, partnership inquiries, or
            privacy questions, reach us directly at:
          </p>
          <p className="mt-2">
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {siteConfig.contactEmail}
            </a>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Clock
              className="h-4 w-4 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
            Verification Turnaround
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            We review reported rate changes against official provider
            documentation within <strong>24–48 hours</strong>. Once confirmed,
            updating <code className="font-mono">/src/data/pricing.json</code>{" "}
            automatically refreshes every calculator and comparison page sitewide.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <PricingReportForm />
      </div>
    </div>
  );
}
