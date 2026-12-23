import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  description: `The requested page could not be found on ${siteConfig.name}. Explore our free LLM API, RAG Vector DB, and Cloud Egress cost calculators.`,
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
        <Calculator className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
        Error 404
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The calculator or comparison URL you requested does not exist or may
        have moved. Jump directly to one of our core FinOps tools below:
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          Go to {siteConfig.name} Hub
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          href="/llm-api-cost-calculator"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          LLM API Calculator
        </Link>
        <Link
          href="/rag-cost-calculator"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          RAG Cost Estimator
        </Link>
        <Link
          href="/cloud-egress-calculator"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Cloud Egress Calculator
        </Link>
      </div>
    </div>
  );
}
