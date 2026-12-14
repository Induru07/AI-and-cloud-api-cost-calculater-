"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { pricingData } from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";

const SUPPORT_EMAIL = siteConfig.contactEmail;

export function PricingReportForm() {
  const [category, setCategory] = useState("LLM API Pricing");
  const [providerModel, setProviderModel] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [details, setDetails] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const subject = `[Pricing Update] ${category}: ${providerModel || "Rate Change"}`;
    const bodyLines = [
      `Category: ${category}`,
      `Provider / Model: ${providerModel}`,
      `Official Pricing URL: ${sourceUrl || "N/A"}`,
      `Dataset Revision Checked: ${pricingData.lastUpdated}`,
      reporterEmail ? `Reporter Email: ${reporterEmail}` : "",
      "",
      "Updated Rate / Correction Details:",
      details,
    ].filter(Boolean);

    const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    setSubmitted(true);
    window.location.href = mailtoHref;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Report Outdated Pricing or Request a Model
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Submit the form below to open a pre-formatted verification ticket in
          your email client directly to our pricing maintainers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-category"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Pricing Category
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="LLM API Pricing">LLM API Pricing</option>
            <option value="Embedding / Vector DB">
              Embedding / Vector DB Tier
            </option>
            <option value="Cloud Storage & Egress">
              Cloud Storage &amp; Egress
            </option>
            <option value="New Model Request">New Model / Provider Request</option>
            <option value="Calculator Bug / Feedback">
              Calculator Bug / General Feedback
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="report-model"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Provider &amp; Model / Service Name *
          </label>
          <input
            id="report-model"
            type="text"
            required
            placeholder="e.g., OpenAI GPT-4.1 or Cloudflare R2"
            value={providerModel}
            onChange={(e) => setProviderModel(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-url"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Official Vendor Pricing URL
          </label>
          <input
            id="report-url"
            type="url"
            placeholder="https://..."
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="report-email"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Your Email (optional, for update confirmation)
          </label>
          <input
            id="report-email"
            type="email"
            placeholder="you@company.com"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="report-details"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          What Changed? (New input/output rate, free tier, or bug details) *
        </label>
        <textarea
          id="report-details"
          rows={4}
          required
          placeholder="Example: Input token price dropped from $2.50/1M to $1.75/1M on 2026-12-14..."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send Pricing Report
        </button>

        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          {SUPPORT_EMAIL}
        </a>
      </div>

      {submitted && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Your mail client has been opened with the structured report. If it
            did not launch automatically, email{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-mono font-semibold underline"
            >
              {SUPPORT_EMAIL}
            </a>{" "}
            directly.
          </span>
        </div>
      )}
    </form>
  );
}
