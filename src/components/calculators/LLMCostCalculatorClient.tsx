"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Download,
  Link2,
  RotateCcw,
  TrendingDown,
  Scale,
  Trophy,
} from "lucide-react";
import {
  calculateLLMCost,
  formatCurrency,
  formatCompactNumber,
  pricingData,
  type LLMModelPricing,
} from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";

/* ------------------------------------------------------------------ */
/* Provider groups                                                     */
/* ------------------------------------------------------------------ */

export type ProviderGroup = "openai" | "anthropic" | "google" | "open";

const PROVIDER_GROUPS: {
  key: ProviderGroup;
  label: string;
  barClass: string;
  dotClass: string;
}[] = [
  { key: "openai", label: "OpenAI", barClass: "bg-emerald-600 dark:bg-emerald-500", dotClass: "bg-emerald-600" },
  { key: "anthropic", label: "Anthropic", barClass: "bg-orange-500 dark:bg-orange-400", dotClass: "bg-orange-500" },
  { key: "google", label: "Google Gemini", barClass: "bg-blue-600 dark:bg-blue-500", dotClass: "bg-blue-600" },
  { key: "open", label: "Open-Weight / DeepSeek", barClass: "bg-violet-600 dark:bg-violet-500", dotClass: "bg-violet-600" },
];

const ALL_GROUPS: ProviderGroup[] = PROVIDER_GROUPS.map((g) => g.key);

function groupOf(model: LLMModelPricing): ProviderGroup {
  const p = model.provider.toLowerCase();
  if (p.startsWith("openai")) return "openai";
  if (p.startsWith("anthropic")) return "anthropic";
  if (p.startsWith("google")) return "google";
  return "open"; // DeepSeek, Meta Llama hosts
}

const groupMeta = (key: ProviderGroup) =>
  PROVIDER_GROUPS.find((g) => g.key === key) ?? PROVIDER_GROUPS[0];

/* ------------------------------------------------------------------ */
/* Defaults, limits & URL state                                        */
/* ------------------------------------------------------------------ */

type VolumePeriod = "day" | "month";
type SortKey = "name" | "provider" | "per1k" | "monthly" | "annual";

const DEFAULTS = {
  inputTokens: 2000,
  outputTokens: 500,
  requests: 50000,
  period: "month" as VolumePeriod,
  cache: 0,
  batch: false,
  groups: ALL_GROUPS,
};

const LIMITS = {
  input: { min: 0, max: 2_000_000, sliderMax: 128_000, step: 100 },
  output: { min: 0, max: 200_000, sliderMax: 32_000, step: 50 },
  requests: { min: 0, max: 1_000_000_000 },
};

const DAYS_PER_MONTH = 30;

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function readNumber(params: URLSearchParams, key: string, min: number, max: number, fallback: number) {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? clamp(n, min, max) : fallback;
}

/** Rough tokenizer-free estimate: ~4 chars/token for Latin text, ~1 token per CJK glyph. */
function estimateTokens(text: string) {
  if (!text.trim()) return { tokens: 0, chars: 0, words: 0 };
  const chars = text.length;
  const words = text.trim().split(/\s+/).length;
  const cjk = (text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) ?? []).length;
  const latinChars = chars - cjk;
  const tokens = Math.ceil(Math.max(latinChars / 4, (words - cjk > 0 ? words : 0) * 1.3) + cjk);
  return { tokens, chars, words };
}

/* ------------------------------------------------------------------ */
/* Small UI primitives                                                 */
/* ------------------------------------------------------------------ */

function SliderNumberField({
  label,
  hint,
  value,
  onChange,
  min,
  max,
  sliderMax,
  step,
  disabled,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  sliderMax: number;
  step: number;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          className="w-28 rounded-md border border-slate-300 bg-white px-2 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={sliderMax}
        step={step}
        value={Math.min(value, sliderMax)}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      />
      <div className="mt-0.5 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
        <span>{formatCompactNumber(min)}</span>
        {hint ? <span className="text-slate-500 dark:text-slate-400">{hint}</span> : null}
        <span>{formatCompactNumber(sliderMax)}+</span>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
  sub: string;
  tone: "emerald" | "blue" | "amber";
}) {
  const tones = {
    emerald: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400",
    blue: "border-blue-200 bg-blue-50/70 dark:border-blue-900/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400",
    amber: "border-amber-200 bg-amber-50/70 dark:border-amber-900/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
  }[tone];

  return (
    <div className={`rounded-xl border p-4 ${tones}`}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </div>
      <div className="mt-1.5 truncate font-mono text-xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50" title={value}>
        {value}
      </div>
      <div className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400" title={sub}>
        {sub}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function LLMCostCalculatorClient({
  initialGroups,
}: {
  initialGroups?: ProviderGroup[];
} = {}) {
  const defaultGroups = initialGroups && initialGroups.length > 0 ? initialGroups : DEFAULTS.groups;
  const [inputTokens, setInputTokens] = useState(DEFAULTS.inputTokens);
  const [outputTokens, setOutputTokens] = useState(DEFAULTS.outputTokens);
  const [requests, setRequests] = useState(DEFAULTS.requests);
  const [period, setPeriod] = useState<VolumePeriod>(DEFAULTS.period);
  const [cache, setCache] = useState(DEFAULTS.cache);
  const [batch, setBatch] = useState(DEFAULTS.batch);
  const [groups, setGroups] = useState<ProviderGroup[]>(defaultGroups);

  const [useSample, setUseSample] = useState(false);
  const [sampleText, setSampleText] = useState("");

  const [sortKey, setSortKey] = useState<SortKey>("monthly");
  const [sortAsc, setSortAsc] = useState(true);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sampleId = useId();

  /* ---- Read URL query params once on mount ---- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setInputTokens(readNumber(params, "in", LIMITS.input.min, LIMITS.input.max, DEFAULTS.inputTokens));
    setOutputTokens(readNumber(params, "out", LIMITS.output.min, LIMITS.output.max, DEFAULTS.outputTokens));
    setRequests(readNumber(params, "req", LIMITS.requests.min, LIMITS.requests.max, DEFAULTS.requests));
    setCache(readNumber(params, "cache", 0, 90, DEFAULTS.cache));
    const per = params.get("per");
    if (per === "day" || per === "month") setPeriod(per);
    setBatch(params.get("batch") === "1");
    const p = params.get("p");
    if (p !== null) {
      const parsed = p.split(",").filter((k): k is ProviderGroup => ALL_GROUPS.includes(k as ProviderGroup));
      setGroups(parsed);
    }
    setHydrated(true);
  }, []);

  /* ---- Build shareable query string ---- */
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("in", String(inputTokens));
    params.set("out", String(outputTokens));
    params.set("req", String(requests));
    if (period !== "month") params.set("per", period);
    params.set("cache", String(cache));
    if (batch) params.set("batch", "1");
    if (groups.length !== ALL_GROUPS.length) params.set("p", groups.join(","));
    return params.toString();
  }, [inputTokens, outputTokens, requests, period, cache, batch, groups]);

  /* ---- Sync state to URL (debounced, no history spam) ---- */
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      const url = `${window.location.pathname}?${queryString}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => clearTimeout(t);
  }, [queryString, hydrated]);

  useEffect(() => () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
  }, []);

  /* ---- Sample prompt estimator ---- */
  const sampleEstimate = useMemo(() => estimateTokens(sampleText), [sampleText]);

  function handleSampleChange(text: string) {
    setSampleText(text);
    const est = estimateTokens(text).tokens;
    setInputTokens(clamp(est, LIMITS.input.min, LIMITS.input.max));
  }

  /* ---- Cost computation ---- */
  const monthlyRequests = period === "day" ? requests * DAYS_PER_MONTH : requests;

  const rows = useMemo(() => {
    return pricingData.llmModels
      .filter((m) => groups.includes(groupOf(m)))
      .map((model) => {
        const b = calculateLLMCost(model, {
          inputTokensPerRequest: inputTokens,
          outputTokensPerRequest: outputTokens,
          requestsPerDay: monthlyRequests / DAYS_PER_MONTH,
          daysPerMonth: DAYS_PER_MONTH,
          cacheHitRatioPercent: cache,
          useBatchApi: batch,
        });
        return {
          model,
          group: groupOf(model),
          per1k: b.costPer1kRequests,
          monthly: b.totalMonthly,
          annual: b.totalMonthly * 12,
          exceedsContext: inputTokens + outputTokens > model.contextWindow,
        };
      });
  }, [groups, inputTokens, outputTokens, monthlyRequests, cache, batch]);

  const byCost = useMemo(() => [...rows].sort((a, b) => a.monthly - b.monthly), [rows]);

  const cheapest = byCost[0];
  const priciest = byCost[byCost.length - 1];
  const midTier = byCost.length ? byCost[Math.floor((byCost.length - 1) / 2)] : undefined;
  const savings = cheapest && priciest ? priciest.monthly - cheapest.monthly : 0;
  const savingsPct = priciest && priciest.monthly > 0 ? (savings / priciest.monthly) * 100 : 0;
  const maxMonthly = priciest?.monthly ?? 0;

  const sortedRows = useMemo(() => {
    const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
    const dir = sortAsc ? 1 : -1;
    return [...rows].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return dir * collator.compare(a.model.name, b.model.name);
        case "provider":
          return dir * collator.compare(a.model.provider, b.model.provider);
        case "per1k":
          return dir * (a.per1k - b.per1k);
        case "annual":
          return dir * (a.annual - b.annual);
        default:
          return dir * (a.monthly - b.monthly);
      }
    });
  }, [rows, sortKey, sortAsc]);

  /* ---- Actions ---- */
  function flashStatus(message: string) {
    setStatus(message);
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => {
      setStatus("");
      setCopied(false);
    }, 2500);
  }

  async function copyShareLink() {
    const url = `${window.location.origin}${window.location.pathname}?${queryString}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      flashStatus("Shareable link copied to clipboard");
    } catch {
      window.prompt("Copy this shareable link:", url);
      flashStatus("Clipboard unavailable — link shown in dialog");
    }
  }

  function downloadCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ["Model", "Provider", "Input $/1M", "Cached Input $/1M", "Output $/1M", "Cost per 1K Requests", "Monthly Cost", "Annual Cost"];
    const meta = [
      `# ${siteConfig.name} (${siteConfig.domain}) LLM API cost export — pricing verified ${pricingData.lastUpdated}`,
      `# Input tokens/req: ${inputTokens}; Output tokens/req: ${outputTokens}; Requests/month: ${monthlyRequests}; Cache hit: ${cache}%; Batch API: ${batch ? "on" : "off"}`,
    ];
    const lines = sortedRows.map((r) =>
      [
        r.model.name,
        r.model.provider,
        r.model.inputPer1M,
        r.model.cachedInputPer1M,
        r.model.outputPer1M,
        r.per1k.toFixed(4),
        r.monthly.toFixed(2),
        r.annual.toFixed(2),
      ]
        .map(esc)
        .join(",")
    );
    const csv = [...meta, header.map(esc).join(","), ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `llm-api-costs-${pricingData.lastUpdated}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
    flashStatus(`Downloaded CSV with ${sortedRows.length} models`);
  }

  function resetAll() {
    setInputTokens(DEFAULTS.inputTokens);
    setOutputTokens(DEFAULTS.outputTokens);
    setRequests(DEFAULTS.requests);
    setPeriod(DEFAULTS.period);
    setCache(DEFAULTS.cache);
    setBatch(DEFAULTS.batch);
    setGroups(defaultGroups);
    setUseSample(false);
    setSampleText("");
  }

  function toggleGroup(key: ProviderGroup) {
    setGroups((prev) => (prev.includes(key) ? prev.filter((g) => g !== key) : [...prev, key]));
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const ariaSort = (key: SortKey) =>
    sortKey === key ? (sortAsc ? "ascending" : "descending") : undefined;

  const sortIcon = (k: SortKey) =>
    sortKey !== k ? (
      <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
    ) : sortAsc ? (
      <ArrowUp className="h-3 w-3" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3" aria-hidden="true" />
    );

  const columns: { key: SortKey; label: string; align: "left" | "right" }[] = [
    { key: "name", label: "Model", align: "left" },
    { key: "provider", label: "Provider", align: "left" },
    { key: "per1k", label: "Cost / 1K Requests", align: "right" },
    { key: "monthly", label: "Monthly Cost", align: "right" },
    { key: "annual", label: "Annual Cost", align: "right" },
  ];

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ============ Inputs panel ============ */}
      <section
        aria-labelledby="inputs-heading"
        className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 id="inputs-heading" className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Workload Inputs
          </h2>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Input tokens + sample estimator */}
          <div>
            <SliderNumberField
              label="Input tokens / request"
              value={inputTokens}
              onChange={setInputTokens}
              disabled={useSample}
              {...LIMITS.input}
            />
            <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-400">
              <input
                type="checkbox"
                checked={useSample}
                onChange={(e) => {
                  setUseSample(e.target.checked);
                  if (e.target.checked && sampleText) handleSampleChange(sampleText);
                }}
                className="h-3.5 w-3.5 rounded border-slate-300"
              />
              Estimate from sample prompt
            </label>
            {useSample && (
              <div className="mt-2">
                <label htmlFor={sampleId} className="sr-only">
                  Sample prompt text
                </label>
                <textarea
                  id={sampleId}
                  rows={5}
                  value={sampleText}
                  onChange={(e) => handleSampleChange(e.target.value)}
                  placeholder="Paste a representative system prompt + user message + retrieved context…"
                  className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
                <p className="mt-1 flex flex-wrap gap-x-3 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400" aria-live="polite">
                  <span>{sampleEstimate.chars.toLocaleString()} chars</span>
                  <span>{sampleEstimate.words.toLocaleString()} words</span>
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    ≈ {sampleEstimate.tokens.toLocaleString()} tokens
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-500">
                  Heuristic (~4 chars/token). Real tokenizers vary ±15% by model and language.
                </p>
              </div>
            )}
          </div>

          <SliderNumberField
            label="Output tokens / request"
            value={outputTokens}
            onChange={setOutputTokens}
            {...LIMITS.output}
          />

          {/* Request volume */}
          <fieldset>
            <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">Request volume</legend>
            <div className="mt-1.5 flex gap-2">
              <input
                type="number"
                inputMode="numeric"
                aria-label={`Requests per ${period}`}
                min={LIMITS.requests.min}
                max={LIMITS.requests.max}
                step={period === "day" ? 100 : 1000}
                value={requests}
                onChange={(e) => setRequests(clamp(Number(e.target.value), LIMITS.requests.min, LIMITS.requests.max))}
                className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div role="radiogroup" aria-label="Volume period" className="grid grid-cols-2 rounded-md border border-slate-300 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                {(["day", "month"] as VolumePeriod[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={period === p}
                    onClick={() => {
                      if (p === period) return;
                      // Preserve total traffic when switching units
                      setRequests((r) => (p === "day" ? Math.round(r / DAYS_PER_MONTH) : r * DAYS_PER_MONTH));
                      setPeriod(p);
                    }}
                    className={`rounded px-2.5 py-1 font-medium transition-colors ${
                      period === p
                        ? "bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                    }`}
                  >
                    /{p}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              = {monthlyRequests.toLocaleString()} requests / month ({DAYS_PER_MONTH}-day basis)
            </p>
          </fieldset>

          {/* Advanced */}
          <fieldset className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Advanced
            </legend>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="cache-rate" className="font-semibold text-slate-700 dark:text-slate-300">
                Prompt caching hit rate
              </label>
              <output htmlFor="cache-rate" className="font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                {cache}%
              </output>
            </div>
            <input
              id="cache-rate"
              type="range"
              min={0}
              max={90}
              step={5}
              value={cache}
              onChange={(e) => setCache(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer"
            />
            <label className="mt-3 flex cursor-pointer items-start gap-2 border-t border-slate-200 pt-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <input
                type="checkbox"
                checked={batch}
                onChange={(e) => setBatch(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300"
              />
              <span>
                <span className="font-semibold">Batch API discount</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Applies each model&apos;s published async batch discount (typically 50%) where supported.
                </span>
              </span>
            </label>
          </fieldset>

          {/* Provider filters */}
          <fieldset>
            <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">Providers</legend>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {PROVIDER_GROUPS.map((g) => {
                const count = pricingData.llmModels.filter((m) => groupOf(m) === g.key).length;
                return (
                  <label
                    key={g.key}
                    className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 has-[:checked]:border-blue-300 has-[:checked]:bg-blue-50/60 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:has-[:checked]:border-blue-800 dark:has-[:checked]:bg-blue-950/40"
                  >
                    <input
                      type="checkbox"
                      checked={groups.includes(g.key)}
                      onChange={() => toggleGroup(g.key)}
                      className="h-3.5 w-3.5 rounded border-slate-300"
                    />
                    <span className={`h-2 w-2 shrink-0 rounded-full ${g.dotClass}`} aria-hidden="true" />
                    <span className="flex-1 truncate">{g.label}</span>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">{count}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Share / export */}
          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? "Copied!" : "Copy Shareable Link"}
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              disabled={rows.length === 0}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download CSV
            </button>
          </div>
          <p role="status" className="min-h-[1rem] text-center text-[11px] text-emerald-700 dark:text-emerald-400">
            {status}
          </p>
        </div>
      </section>

      {/* ============ Results panel ============ */}
      <section aria-labelledby="results-heading" className="space-y-6 lg:col-span-8">
        <h2 id="results-heading" className="sr-only">
          Live cost results
        </h2>

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Select at least one provider to compare model costs.
          </div>
        ) : (
          <>
            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiCard
                icon={Trophy}
                tone="emerald"
                label="Cheapest Model"
                value={cheapest ? `${formatCurrency(cheapest.monthly)}/mo` : "—"}
                sub={cheapest ? `${cheapest.model.name} · ${cheapest.model.provider}` : ""}
              />
              <KpiCard
                icon={Scale}
                tone="blue"
                label="Mid-Tier Balance"
                value={midTier ? `${formatCurrency(midTier.monthly)}/mo` : "—"}
                sub={midTier ? `${midTier.model.name} · median of ${byCost.length}` : ""}
              />
              <KpiCard
                icon={TrendingDown}
                tone="amber"
                label="Potential Monthly Savings"
                value={formatCurrency(savings)}
                sub={priciest ? `${savingsPct.toFixed(0)}% vs. ${priciest.model.name}` : ""}
              />
            </div>

            {/* Horizontal bar chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Monthly cost by model</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sorted cheapest → most expensive. Hover or focus a bar to highlight its table row.
                  </p>
                </div>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                  {PROVIDER_GROUPS.filter((g) => groups.includes(g.key)).map((g) => (
                    <li key={g.key} className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${g.dotClass}`} aria-hidden="true" />
                      {g.label}
                    </li>
                  ))}
                </ul>
              </div>

              <ol className="mt-4 space-y-1.5" aria-label="Monthly cost bar chart">
                {byCost.map((r) => {
                  const pct = maxMonthly > 0 ? Math.max(0.75, (r.monthly / maxMonthly) * 100) : 0.75;
                  const active = highlightId === r.model.id;
                  return (
                    <li key={r.model.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHighlightId(r.model.id)}
                        onMouseLeave={() => setHighlightId(null)}
                        onFocus={() => setHighlightId(r.model.id)}
                        onBlur={() => setHighlightId(null)}
                        aria-label={`${r.model.name} (${r.model.provider}): ${formatCurrency(r.monthly)} per month`}
                        className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-md px-2 py-1.5 text-left transition-colors sm:grid-cols-[11rem_minmax(0,1fr)_6.5rem] ${
                          active ? "bg-slate-100 dark:bg-slate-800/70" : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                          {r.model.name}
                        </span>
                        <span className="order-last col-span-2 h-3 overflow-hidden rounded-sm bg-slate-100 sm:order-none sm:col-span-1 dark:bg-slate-800">
                          <span
                            className={`block h-full rounded-sm transition-[width] duration-300 motion-reduce:transition-none ${groupMeta(r.group).barClass}`}
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {formatCurrency(r.monthly)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Sortable table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="llm-table-caption"
                className="overflow-x-auto rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <caption id="llm-table-caption" className="border-b border-slate-200 px-5 py-3 text-left dark:border-slate-800">
                    <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">Model comparison</span>
                    <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                      {inputTokens.toLocaleString()} in / {outputTokens.toLocaleString()} out tokens ·{" "}
                      {monthlyRequests.toLocaleString()} req/mo · {cache}% cached{batch ? " · batch pricing" : ""}
                    </span>
                  </caption>
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                    <tr>
                      {columns.map((c) => (
                        <th key={c.key} scope="col" aria-sort={ariaSort(c.key)} className="p-0">
                          <button
                            type="button"
                            onClick={() => handleSort(c.key)}
                            aria-description="Sortable"
                            className={`flex min-h-[24px] w-full items-center gap-1 px-4 py-3 font-semibold uppercase tracking-wider hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 dark:hover:text-slate-200 ${
                              c.align === "right" ? "justify-end text-right" : "text-left"
                            } ${sortKey === c.key ? "text-slate-900 dark:text-slate-100" : ""}`}
                          >
                            {c.label}
                            {sortIcon(c.key)}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {sortedRows.map((r) => {
                      const isCheapest = r.model.id === cheapest?.model.id;
                      const active = highlightId === r.model.id;
                      return (
                        <tr
                          key={r.model.id}
                          onMouseEnter={() => setHighlightId(r.model.id)}
                          onMouseLeave={() => setHighlightId(null)}
                          className={`transition-colors ${active ? "bg-blue-50/80 dark:bg-blue-950/40" : "hover:bg-slate-50 dark:hover:bg-slate-800/40"}`}
                        >
                          <th scope="row" className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span>{r.model.name}</span>
                              {isCheapest && (
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                  CHEAPEST
                                </span>
                              )}
                              {r.exceedsContext && (
                                <span
                                  className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                  title={`Request exceeds ${r.model.contextWindow.toLocaleString()}-token context window`}
                                >
                                  OVER CONTEXT
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] font-normal text-slate-500 tabular-nums dark:text-slate-400">
                              ${r.model.inputPer1M} in · ${r.model.outputPer1M} out /1M
                            </div>
                          </th>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                              <span className={`h-2 w-2 shrink-0 rounded-full ${groupMeta(r.group).dotClass}`} aria-hidden="true" />
                              {r.model.provider}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatCurrency(r.per1k)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatCurrency(r.monthly)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatCurrency(r.annual)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
