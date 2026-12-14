"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, Sparkles } from "lucide-react";
import {
  calculateLLMCost,
  formatCompactNumber,
  formatCurrency,
  pricingData,
} from "@/lib/pricing";

const PRESETS = [
  {
    label: "Support Chatbot",
    inputTokens: 1800,
    outputTokens: 350,
    requestsPerDay: 2500,
    cacheRatio: 40,
  },
  {
    label: "Code Copilot",
    inputTokens: 8500,
    outputTokens: 1200,
    requestsPerDay: 1000,
    cacheRatio: 60,
  },
  {
    label: "Document Extraction",
    inputTokens: 15000,
    outputTokens: 800,
    requestsPerDay: 5000,
    cacheRatio: 0,
  },
];

const FEATURED_MODEL_IDS = [
  "openai-gpt-4o",
  "openai-gpt-4o-mini",
  "anthropic-claude-3-7-sonnet",
  "google-gemini-2-5-pro",
  "google-gemini-2-5-flash",
  "deepseek-v3",
  "deepseek-r1",
  "meta-llama-3-3-70b-groq",
];

type SortKey = "totalMonthly" | "inputPer1M" | "outputPer1M" | "name";

export function QuickLLMComparison() {
  const [inputTokens, setInputTokens] = useState<number>(2000);
  const [outputTokens, setOutputTokens] = useState<number>(500);
  const [requestsPerDay, setRequestsPerDay] = useState<number>(2500);
  const [cacheRatio, setCacheRatio] = useState<number>(30);
  const [useBatch, setUseBatch] = useState<boolean>(false);
  const [showAllModels, setShowAllModels] = useState<boolean>(false);
  const [sortKey, setSortKey] = useState<SortKey>("totalMonthly");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const rows = useMemo(() => {
    const models = showAllModels
      ? pricingData.llmModels
      : pricingData.llmModels.filter((m) => FEATURED_MODEL_IDS.includes(m.id));

    const computed = models.map((model) => ({
      model,
      breakdown: calculateLLMCost(model, {
        inputTokensPerRequest: inputTokens,
        outputTokensPerRequest: outputTokens,
        requestsPerDay,
        cacheHitRatioPercent: cacheRatio,
        useBatchApi: useBatch,
      }),
    }));

    const collator = new Intl.Collator("en", {
      numeric: true,
      sensitivity: "base",
    });

    computed.sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === "name") {
        return dir * collator.compare(a.model.name, b.model.name);
      }
      if (sortKey === "inputPer1M") {
        return dir * (a.model.inputPer1M - b.model.inputPer1M);
      }
      if (sortKey === "outputPer1M") {
        return dir * (a.model.outputPer1M - b.model.outputPer1M);
      }
      return dir * (a.breakdown.totalMonthly - b.breakdown.totalMonthly);
    });

    return computed;
  }, [
    inputTokens,
    outputTokens,
    requestsPerDay,
    cacheRatio,
    useBatch,
    showAllModels,
    sortKey,
    sortAsc,
  ]);

  const maxMonthly = useMemo(() => {
    return Math.max(...rows.map((r) => r.breakdown.totalMonthly), 0.0001);
  }, [rows]);

  function handleSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(nextKey);
      setSortAsc(true);
    }
  }

  const monthlyRequests = requestsPerDay * 30;
  const totalMonthlyTokens = (inputTokens + outputTokens) * monthlyRequests;

  return (
    <section
      id="quick-compare"
      aria-labelledby="quick-compare-heading"
      className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Quick Preview
          </div>
          <h2
            id="quick-compare-heading"
            className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100"
          >
            Instant 30-Day LLM API Cost Comparison
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Adjust workload tokens, daily request volume, and prompt cache hit
            rate to benchmark popular models side-by-side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInputTokens(preset.inputTokens);
                setOutputTokens(preset.outputTokens);
                setRequestsPerDay(preset.requestsPerDay);
                setCacheRatio(preset.cacheRatio);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-700 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-6 dark:border-slate-800 dark:bg-slate-950/40">
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="qc-input-tokens"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Input Tokens / Req
            </label>
            <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
              {inputTokens.toLocaleString()}
            </span>
          </div>
          <input
            id="qc-input-tokens"
            type="range"
            min={100}
            max={50000}
            step={100}
            value={inputTokens}
            onChange={(e) => setInputTokens(Number(e.target.value))}
            className="mt-2 w-full cursor-pointer"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
            <span>100</span>
            <span>25K</span>
            <span>50K</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="qc-output-tokens"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Output Tokens / Req
            </label>
            <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
              {outputTokens.toLocaleString()}
            </span>
          </div>
          <input
            id="qc-output-tokens"
            type="range"
            min={50}
            max={10000}
            step={50}
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value))}
            className="mt-2 w-full cursor-pointer"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
            <span>50</span>
            <span>5K</span>
            <span>10K</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="qc-requests-day"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Requests / Day
            </label>
            <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
              {requestsPerDay.toLocaleString()}
            </span>
          </div>
          <input
            id="qc-requests-day"
            type="range"
            min={100}
            max={100000}
            step={100}
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Number(e.target.value))}
            className="mt-2 w-full cursor-pointer"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
            <span>100</span>
            <span>50K</span>
            <span>100K</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="qc-cache-hit"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Prompt Cache Hit %
            </label>
            <span className="font-mono text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {cacheRatio}%
            </span>
          </div>
          <input
            id="qc-cache-hit"
            type="range"
            min={0}
            max={95}
            step={5}
            value={cacheRatio}
            onChange={(e) => setCacheRatio(Number(e.target.value))}
            className="mt-2 w-full cursor-pointer"
          />
          <div className="mt-1.5 flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={useBatch}
                onChange={(e) => setUseBatch(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300"
              />
              <span>Apply Batch API Discount</span>
            </label>
          </div>
        </div>
      </div>

      {/* Workload Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 text-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
          <span>
            Monthly Requests:{" "}
            <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
              {monthlyRequests.toLocaleString()}
            </strong>
          </span>
          <span>
            Monthly Volume:{" "}
            <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
              {formatCompactNumber(totalMonthlyTokens)} tokens
            </strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAllModels((prev) => !prev)}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {showAllModels
            ? `Show Top ${FEATURED_MODEL_IDS.length} Flagships`
            : `Show All ${pricingData.llmModels.length} Models`}
        </button>
      </div>

      {/* Accessible Responsive & Sortable Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="quick-compare-caption"
        className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <caption id="quick-compare-caption" className="sr-only">
            30-day LLM API cost comparison across providers
          </caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
            <tr>
              <th
                scope="col"
                aria-sort={
                  sortKey === "name"
                    ? sortAsc
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className="p-0"
              >
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  aria-description="Sortable"
                  className="flex w-full items-center gap-1 px-5 py-3 text-left font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Model &amp; Provider
                  <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "inputPer1M"
                    ? sortAsc
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className="p-0 text-right"
              >
                <button
                  type="button"
                  onClick={() => handleSort("inputPer1M")}
                  aria-description="Sortable"
                  className="flex w-full items-center justify-end gap-1 px-4 py-3 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Input / 1M
                  <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "outputPer1M"
                    ? sortAsc
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className="p-0 text-right"
              >
                <button
                  type="button"
                  onClick={() => handleSort("outputPer1M")}
                  aria-description="Sortable"
                  className="flex w-full items-center justify-end gap-1 px-4 py-3 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Output / 1M
                  <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Context
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Cost / 1K Reqs
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "totalMonthly"
                    ? sortAsc
                      ? "ascending"
                      : "descending"
                    : undefined
                }
                className="p-0 text-right"
              >
                <button
                  type="button"
                  onClick={() => handleSort("totalMonthly")}
                  aria-description="Sortable"
                  className="flex w-full items-center justify-end gap-1 px-5 py-3 font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100"
                >
                  Est. 30-Day Bill
                  <ArrowUpDown className="h-3 w-3 opacity-80" aria-hidden="true" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {rows.map(({ model, breakdown }, index) => {
              const barPercent = Math.max(
                2,
                Math.min(100, (breakdown.totalMonthly / maxMonthly) * 100)
              );
              const isCheapest =
                sortKey === "totalMonthly" && sortAsc && index === 0;

              return (
                <tr
                  key={model.id}
                  className="transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                >
                  <th
                    scope="row"
                    className="px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100"
                  >
                    <div className="flex items-center gap-2">
                      <span>{model.name}</span>
                      {isCheapest && (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          LOWEST
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {model.provider} • {model.category}
                    </div>
                  </th>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                    <div>${model.inputPer1M.toFixed(2)}</div>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                      cache ${model.cachedInputPer1M}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                    ${model.outputPer1M.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums dark:text-slate-400">
                    {formatCompactNumber(model.contextWindow)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                    {formatCurrency(breakdown.costPer1kRequests)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                      {formatCurrency(breakdown.totalMonthly)}
                    </div>
                    <div className="mt-1 ml-auto h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${barPercent}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 text-xs sm:flex-row sm:px-6 dark:border-slate-800 dark:bg-slate-950/40">
        <span className="text-slate-500 dark:text-slate-400">
          Need custom system prompts, multi-turn history growth, or word-to-token
          conversion?
        </span>
        <Link
          href="/llm-api-cost-calculator"
          className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Open Full LLM Cost Calculator
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
