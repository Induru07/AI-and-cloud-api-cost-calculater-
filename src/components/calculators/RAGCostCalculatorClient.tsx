"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Check,
  Database,
  Download,
  Layers,
  Link2,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  calculateLLMCost,
  formatCompactNumber,
  formatCurrency,
  pricingData,
} from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";

type DocLengthUnit = "words" | "pages";

const WORDS_PER_PAGE = 500; // ~500 words per standard single-spaced page (~667 tokens)
const TOKENS_PER_WORD = 1.3333;

const DEFAULTS = {
  docs: 50000,
  docLength: 1200, // in words (or 3 pages when toggled)
  docUnit: "words" as DocLengthUnit,
  chunkSize: 512,
  overlap: 15,
  embedId: "openai-text-embedding-3-small",
  vectorDbId: "pinecone-serverless",
  monthlyQueries: 100000,
  topK: 6,
  llmId: "openai-gpt-4o-mini",
  answerTokens: 350,
  cacheHit: 25,
};

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function readNum(
  params: URLSearchParams,
  key: string,
  min: number,
  max: number,
  fallback: number
) {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? clamp(n, min, max) : fallback;
}

export function RAGCostCalculatorClient() {
  const [docs, setDocs] = useState<number>(DEFAULTS.docs);
  const [docLength, setDocLength] = useState<number>(DEFAULTS.docLength);
  const [docUnit, setDocUnit] = useState<DocLengthUnit>(DEFAULTS.docUnit);
  const [chunkSize, setChunkSize] = useState<number>(DEFAULTS.chunkSize);
  const [overlap, setOverlap] = useState<number>(DEFAULTS.overlap);
  const [embedId, setEmbedId] = useState<string>(DEFAULTS.embedId);
  const [vectorDbId, setVectorDbId] = useState<string>(DEFAULTS.vectorDbId);
  const [monthlyQueries, setMonthlyQueries] = useState<number>(
    DEFAULTS.monthlyQueries
  );
  const [topK, setTopK] = useState<number>(DEFAULTS.topK);
  const [llmId, setLlmId] = useState<string>(DEFAULTS.llmId);
  const [answerTokens, setAnswerTokens] = useState<number>(
    DEFAULTS.answerTokens
  );
  const [cacheHit, setCacheHit] = useState<number>(DEFAULTS.cacheHit);

  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const docsInputId = useId();
  const lenInputId = useId();
  const chunkInputId = useId();
  const queriesInputId = useId();
  const topKInputId = useId();

  /* ---- Hydrate from URL query parameters ---- */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setDocs(readNum(p, "docs", 1, 100_000_000, DEFAULTS.docs));
    const unit = p.get("unit") === "pages" ? "pages" : "words";
    setDocUnit(unit);
    setDocLength(
      readNum(
        p,
        "len",
        1,
        unit === "pages" ? 10000 : 5_000_000,
        unit === "pages" ? 3 : DEFAULTS.docLength
      )
    );
    setChunkSize(readNum(p, "chunk", 64, 8192, DEFAULTS.chunkSize));
    setOverlap(readNum(p, "ov", 0, 50, DEFAULTS.overlap));
    setMonthlyQueries(readNum(p, "q", 0, 1_000_000_000, DEFAULTS.monthlyQueries));
    setTopK(readNum(p, "k", 1, 50, DEFAULTS.topK));
    setAnswerTokens(readNum(p, "out", 32, 16000, DEFAULTS.answerTokens));
    setCacheHit(readNum(p, "cache", 0, 90, DEFAULTS.cacheHit));

    const emb = p.get("emb");
    if (emb && pricingData.embeddingModels.some((m) => m.id === emb)) {
      setEmbedId(emb);
    }
    const vdb = p.get("vdb");
    if (vdb && pricingData.vectorDbTiers.some((v) => v.id === vdb)) {
      setVectorDbId(vdb);
    }
    const llm = p.get("llm");
    if (llm && pricingData.llmModels.some((m) => m.id === llm)) {
      setLlmId(llm);
    }

    setHydrated(true);
  }, []);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("docs", String(docs));
    p.set("len", String(docLength));
    p.set("unit", docUnit);
    p.set("chunk", String(chunkSize));
    p.set("ov", String(overlap));
    p.set("emb", embedId);
    p.set("vdb", vectorDbId);
    p.set("q", String(monthlyQueries));
    p.set("k", String(topK));
    p.set("llm", llmId);
    if (answerTokens !== DEFAULTS.answerTokens) p.set("out", String(answerTokens));
    if (cacheHit !== DEFAULTS.cacheHit) p.set("cache", String(cacheHit));
    return p.toString();
  }, [
    docs,
    docLength,
    docUnit,
    chunkSize,
    overlap,
    embedId,
    vectorDbId,
    monthlyQueries,
    topK,
    llmId,
    answerTokens,
    cacheHit,
  ]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      const url = `${window.location.pathname}?${queryString}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => clearTimeout(t);
  }, [queryString, hydrated]);

  useEffect(
    () => () => {
      if (statusTimer.current) clearTimeout(statusTimer.current);
    },
    []
  );

  const embeddingModel =
    pricingData.embeddingModels.find((m) => m.id === embedId) ??
    pricingData.embeddingModels[0];
  const vectorDb =
    pricingData.vectorDbTiers.find((v) => v.id === vectorDbId) ??
    pricingData.vectorDbTiers[0];
  const llmModel =
    pricingData.llmModels.find((m) => m.id === llmId) ??
    pricingData.llmModels[0];

  /* ---- RAG & Year-1 Cost Math ---- */
  const metrics = useMemo(() => {
    const wordsPerDoc =
      docUnit === "pages" ? docLength * WORDS_PER_PAGE : docLength;
    const rawTokensPerDoc = Math.max(1, Math.round(wordsPerDoc * TOKENS_PER_WORD));

    const stepTokens = Math.max(
      16,
      Math.round(chunkSize * (1 - overlap / 100))
    );
    const chunksPerDoc =
      rawTokensPerDoc <= chunkSize
        ? 1
        : 1 + Math.ceil((rawTokensPerDoc - chunkSize) / stepTokens);

    const embeddedTokensPerDoc =
      chunksPerDoc === 1 ? rawTokensPerDoc : chunksPerDoc * chunkSize;

    const totalVectors = docs * chunksPerDoc;
    const totalIndexingTokens = docs * embeddedTokensPerDoc;

    const oneTimeIndexingCost =
      (totalIndexingTokens / 1_000_000) * embeddingModel.pricePer1M;

    // Vector storage footprint: FP32 vector bytes + ~512B metadata/chunk text index + 1.35x index overhead
    const bytesPerVector = embeddingModel.dimensions * 4 + 512;
    const vectorStorageGb = Math.max(
      0.01,
      (totalVectors * bytesPerVector * 1.35) / (1024 * 1024 * 1024)
    );

    const monthlyVectorStorageOnly =
      vectorDb.baseMonthly + vectorStorageGb * vectorDb.storagePerGbMonth;
    const monthlyVectorQueryReads =
      (monthlyQueries / 1_000_000) * vectorDb.readUnitsPer1M;
    const monthlyVectorCost = monthlyVectorStorageOnly + monthlyVectorQueryReads;

    // Query embedding cost (~60 tokens per user search query) + LLM synthesis
    const monthlyQueryEmbeddingCost =
      ((monthlyQueries * 60) / 1_000_000) * embeddingModel.pricePer1M;

    const systemAndQueryPromptTokens = 350;
    const retrievedContextTokens = topK * chunkSize;
    const totalPromptTokensPerQuery =
      systemAndQueryPromptTokens + retrievedContextTokens;

    const llmCost = calculateLLMCost(llmModel, {
      inputTokensPerRequest: totalPromptTokensPerQuery,
      outputTokensPerRequest: answerTokens,
      requestsPerDay: monthlyQueries / 30,
      daysPerMonth: 30,
      cacheHitRatioPercent: cacheHit,
    });

    const monthlyQueryTotalCost =
      llmCost.totalMonthly + monthlyQueryEmbeddingCost;
    const monthlyRecurringTotal = monthlyVectorCost + monthlyQueryTotalCost;

    // Year-1 totals
    const year1Indexing = oneTimeIndexingCost;
    const year1VectorDb = monthlyVectorCost * 12;
    const year1LlmQueries = monthlyQueryTotalCost * 12;
    const year1Total = year1Indexing + year1VectorDb + year1LlmQueries;

    return {
      wordsPerDoc,
      rawTokensPerDoc,
      chunksPerDoc,
      totalVectors,
      totalIndexingTokens,
      oneTimeIndexingCost,
      vectorStorageGb,
      monthlyVectorCost,
      monthlyQueryEmbeddingCost,
      totalPromptTokensPerQuery,
      retrievedContextTokens,
      monthlyLlmOnlyCost: llmCost.totalMonthly,
      monthlyQueryTotalCost,
      monthlyRecurringTotal,
      costPer1kQueries:
        monthlyQueries > 0 ? (monthlyRecurringTotal / monthlyQueries) * 1000 : 0,
      year1Indexing,
      year1VectorDb,
      year1LlmQueries,
      year1Total,
    };
  }, [
    docs,
    docLength,
    docUnit,
    chunkSize,
    overlap,
    embeddingModel,
    vectorDb,
    monthlyQueries,
    topK,
    llmModel,
    answerTokens,
    cacheHit,
  ]);

  function flashStatus(msg: string) {
    setStatus(msg);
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
      flashStatus("Shareable RAG estimate link copied");
    } catch {
      window.prompt("Copy shareable RAG link:", url);
    }
  }

  function downloadCsv() {
    const rows = [
      ["Metric", "Value", "Notes"],
      ["Pricing Verified", pricingData.lastUpdated, siteConfig.name],
      ["Documents", String(docs), `${docLength} ${docUnit}/doc`],
      ["Chunk Size & Overlap", `${chunkSize} tokens`, `${overlap}% overlap (${metrics.chunksPerDoc} chunks/doc)`],
      ["Total Indexed Vectors", String(metrics.totalVectors), `${metrics.vectorStorageGb.toFixed(2)} GB estimated footprint`],
      ["Embedding Model", `${embeddingModel.provider} ${embeddingModel.name}`, `$${embeddingModel.pricePer1M}/1M tokens`],
      ["Vector Database Tier", vectorDb.name, `$${vectorDb.storagePerGbMonth}/GB-mo`],
      ["Synthesis LLM", `${llmModel.provider} ${llmModel.name}`, `Top-${topK} chunks (${metrics.totalPromptTokensPerQuery} in / ${answerTokens} out tokens)`],
      ["One-Time Indexing Cost (USD)", metrics.oneTimeIndexingCost.toFixed(4), "Initial corpus embedding"],
      ["Monthly Vector DB Cost (USD)", metrics.monthlyVectorCost.toFixed(2), "Storage + read units"],
      ["Monthly LLM & Query Cost (USD)", metrics.monthlyQueryTotalCost.toFixed(2), `${monthlyQueries} queries/month`],
      ["Total Year-1 TCO (USD)", metrics.year1Total.toFixed(2), "Indexing + 12 months vector DB & LLM queries"],
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `rag-cost-estimate-${pricingData.lastUpdated}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
    flashStatus("Downloaded RAG Year-1 breakdown CSV");
  }

  function resetAll() {
    setDocs(DEFAULTS.docs);
    setDocLength(DEFAULTS.docLength);
    setDocUnit(DEFAULTS.docUnit);
    setChunkSize(DEFAULTS.chunkSize);
    setOverlap(DEFAULTS.overlap);
    setEmbedId(DEFAULTS.embedId);
    setVectorDbId(DEFAULTS.vectorDbId);
    setMonthlyQueries(DEFAULTS.monthlyQueries);
    setTopK(DEFAULTS.topK);
    setLlmId(DEFAULTS.llmId);
    setAnswerTokens(DEFAULTS.answerTokens);
    setCacheHit(DEFAULTS.cacheHit);
  }

  // Percentages for Year-1 visual chart
  const y1Denom = Math.max(metrics.year1Total, 0.0001);
  const idxPct = (metrics.year1Indexing / y1Denom) * 100;
  const vdbPct = (metrics.year1VectorDb / y1Denom) * 100;
  const llmPct = (metrics.year1LlmQueries / y1Denom) * 100;

  // Monthly cumulative points for 12-month SVG/bar progression
  const monthlyProgression = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const cumulative =
        metrics.oneTimeIndexingCost + metrics.monthlyRecurringTotal * monthNum;
      return { monthNum, cumulative };
    });
  }, [metrics.oneTimeIndexingCost, metrics.monthlyRecurringTotal]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ============ Left Inputs Panel ============ */}
      <section
        aria-labelledby="rag-inputs-heading"
        className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2
            id="rag-inputs-heading"
            className="text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            RAG Corpus &amp; Query Parameters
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
          {/* 1. Number of documents */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={docsInputId}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Number of documents
              </label>
              <input
                id={docsInputId}
                type="number"
                min={1}
                max={100_000_000}
                step={1000}
                value={docs}
                onChange={(e) =>
                  setDocs(clamp(Number(e.target.value), 1, 100_000_000))
                }
                className="w-32 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <input
              type="range"
              aria-label="Number of documents slider"
              min={100}
              max={500000}
              step={500}
              value={Math.min(500000, docs)}
              onChange={(e) => setDocs(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer"
            />
            <div className="mt-0.5 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>100</span>
              <span>250K</span>
              <span>500K+</span>
            </div>
          </div>

          {/* 2. Average words / pages per document */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={lenInputId}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Average length per document
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id={lenInputId}
                  type="number"
                  min={1}
                  max={docUnit === "pages" ? 10000 : 5_000_000}
                  step={docUnit === "pages" ? 1 : 100}
                  value={docLength}
                  onChange={(e) =>
                    setDocLength(
                      clamp(
                        Number(e.target.value),
                        1,
                        docUnit === "pages" ? 10000 : 5_000_000
                      )
                    )
                  }
                  className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <div
                  role="radiogroup"
                  aria-label="Document length unit"
                  className="grid grid-cols-2 rounded-md border border-slate-300 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {(["words", "pages"] as DocLengthUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      role="radio"
                      aria-checked={docUnit === u}
                      onClick={() => {
                        if (u === docUnit) return;
                        setDocLength((prev) =>
                          u === "pages"
                            ? Math.max(1, Math.round(prev / WORDS_PER_PAGE))
                            : prev * WORDS_PER_PAGE
                        );
                        setDocUnit(u);
                      }}
                      className={`rounded px-2 py-1 font-medium capitalize transition-colors ${
                        docUnit === u
                          ? "bg-white text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-400"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              ≈ {metrics.rawTokensPerDoc.toLocaleString()} tokens/doc •{" "}
              {metrics.chunksPerDoc.toLocaleString()} chunks/doc (1 page ≈ 500 words)
            </p>
          </div>

          {/* 3. Chunk size & overlap % */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/50">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={chunkInputId}
                  className="font-semibold text-slate-700 dark:text-slate-300"
                >
                  Chunk size (tokens)
                </label>
                <span className="font-mono font-bold text-blue-600 tabular-nums dark:text-blue-400">
                  {chunkSize}
                </span>
              </div>
              <input
                id={chunkInputId}
                type="range"
                min={128}
                max={2048}
                step={64}
                value={Math.min(2048, chunkSize)}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer"
              />
              <div className="mt-0.5 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                <span>128</span>
                <span>512</span>
                <span>2048</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="rag-overlap-slider"
                  className="font-semibold text-slate-700 dark:text-slate-300"
                >
                  Chunk overlap %
                </label>
                <span className="font-mono font-bold text-blue-600 tabular-nums dark:text-blue-400">
                  {overlap}%
                </span>
              </div>
              <input
                id="rag-overlap-slider"
                type="range"
                min={0}
                max={50}
                step={5}
                value={overlap}
                onChange={(e) => setOverlap(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer"
              />
              <div className="mt-0.5 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                <span>0%</span>
                <span>20%</span>
                <span>50%</span>
              </div>
            </div>
          </div>

          {/* 4. Embedding model & Vector DB selector */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="rag-embed-select"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Embedding model
              </label>
              <select
                id="rag-embed-select"
                value={embedId}
                onChange={(e) => setEmbedId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {pricingData.embeddingModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.provider} — {m.name} (${m.pricePer1M}/1M • {m.dimensions}d)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rag-vectordb-select"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Vector database storage tier
              </label>
              <select
                id="rag-vectordb-select"
                value={vectorDbId}
                onChange={(e) => setVectorDbId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {pricingData.vectorDbTiers.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} (${v.storagePerGbMonth}/GB-mo
                    {v.baseMonthly > 0 ? ` + $${v.baseMonthly} base` : ""})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5. Monthly user queries & Top-K */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={queriesInputId}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Monthly user queries
              </label>
              <input
                id={queriesInputId}
                type="number"
                min={0}
                max={1_000_000_000}
                step={5000}
                value={monthlyQueries}
                onChange={(e) =>
                  setMonthlyQueries(
                    clamp(Number(e.target.value), 0, 1_000_000_000)
                  )
                }
                className="w-32 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <input
              type="range"
              aria-label="Monthly user queries slider"
              min={0}
              max={1000000}
              step={5000}
              value={Math.min(1000000, monthlyQueries)}
              onChange={(e) => setMonthlyQueries(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={topKInputId}
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Retrieved chunks (Top-K)
              </label>
              <input
                id={topKInputId}
                type="number"
                min={1}
                max={50}
                value={topK}
                onChange={(e) => setTopK(clamp(Number(e.target.value), 1, 50))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="rag-answer-out"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Answer output tokens
              </label>
              <input
                id="rag-answer-out"
                type="number"
                min={32}
                max={16000}
                step={50}
                value={answerTokens}
                onChange={(e) =>
                  setAnswerTokens(clamp(Number(e.target.value), 32, 16000))
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {/* 6. LLM Synthesis Model + Cache Hit */}
          <div>
            <label
              htmlFor="rag-llm-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              LLM synthesis model
            </label>
            <select
              id="rag-llm-select"
              value={llmId}
              onChange={(e) => setLlmId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {pricingData.llmModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.provider} — {m.name} (${m.inputPer1M} in / ${m.outputPer1M} out)
                </option>
              ))}
            </select>

            <div className="mt-3 flex items-center justify-between text-xs">
              <label
                htmlFor="rag-cache-hit"
                className="font-medium text-slate-600 dark:text-slate-400"
              >
                Prompt cache hit rate
              </label>
              <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                {cacheHit}%
              </span>
            </div>
            <input
              id="rag-cache-hit"
              type="range"
              min={0}
              max={90}
              step={5}
              value={cacheHit}
              onChange={(e) => setCacheHit(Number(e.target.value))}
              className="mt-1 w-full cursor-pointer"
            />
          </div>

          {/* Share & CSV Export */}
          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied!" : "Copy Shareable Link"}
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download CSV
            </button>
          </div>
          <p
            role="status"
            className="min-h-[1rem] text-center text-[11px] text-emerald-700 dark:text-emerald-400"
          >
            {status}
          </p>
        </div>
      </section>

      {/* ============ Right Live Results Panel ============ */}
      <section
        aria-labelledby="rag-results-heading"
        className="space-y-6 lg:col-span-7"
      >
        <h2 id="rag-results-heading" className="sr-only">
          RAG Cost Estimate Results
        </h2>

        {/* 4 Highlight KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-900/60 dark:bg-violet-950/30">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-400">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              One-Time Indexing Cost
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(metrics.oneTimeIndexingCost)}
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
              {formatCompactNumber(metrics.totalVectors)} vectors •{" "}
              {formatCompactNumber(metrics.totalIndexingTokens)} embed tokens
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              Monthly Vector Storage
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(metrics.monthlyVectorCost)}
              <span className="text-xs font-normal text-slate-500">/mo</span>
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
              {metrics.vectorStorageGb.toFixed(2)} GB ({embeddingModel.dimensions}d) •{" "}
              {vectorDb.provider}
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Monthly LLM Query Cost
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(metrics.monthlyQueryTotalCost)}
              <span className="text-xs font-normal text-slate-500">/mo</span>
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
              {metrics.totalPromptTokensPerQuery.toLocaleString()} in /{" "}
              {answerTokens} out • {formatCurrency(metrics.costPer1kQueries)}/1K
              queries
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-slate-900 p-4 text-white dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Total Year-1 RAG Cost
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-white">
              {formatCurrency(metrics.year1Total)}
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-300 tabular-nums">
              Indexing + 12× ({formatCurrency(metrics.monthlyRecurringTotal)}/mo
              run rate)
            </div>
          </div>
        </div>

        {/* Year-1 Cost Breakdown Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Year-1 Total Cost of Ownership Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                12-month expenditure split across initial embedding, managed
                vector storage, and LLM answer synthesis.
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-slate-900 tabular-nums dark:text-slate-100">
              Year-1 Total: {formatCurrency(metrics.year1Total)}
            </span>
          </div>

          {/* Stacked Proportion Bar */}
          <div
            role="img"
            aria-label={`Year 1 cost split: Indexing ${idxPct.toFixed(1)}%, Vector DB ${vdbPct.toFixed(1)}%, LLM Queries ${llmPct.toFixed(1)}%`}
            className="mt-4 flex h-5 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800"
          >
            <div
              className="bg-violet-600 transition-all duration-300"
              style={{ width: `${Math.max(idxPct > 0 ? 1 : 0, idxPct)}%` }}
              title={`One-Time Indexing: ${formatCurrency(metrics.year1Indexing)}`}
            />
            <div
              className="bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.max(vdbPct > 0 ? 1 : 0, vdbPct)}%` }}
              title={`12-Month Vector Storage: ${formatCurrency(metrics.year1VectorDb)}`}
            />
            <div
              className="bg-blue-600 transition-all duration-300"
              style={{ width: `${Math.max(llmPct > 0 ? 1 : 0, llmPct)}%` }}
              title={`12-Month LLM Queries: ${formatCurrency(metrics.year1LlmQueries)}`}
            />
          </div>

          {/* Component Horizontal Bars */}
          <div className="mt-5 space-y-3 text-xs">
            {[
              {
                label: "One-Time Corpus Embedding",
                sub: `${embeddingModel.name} (${formatCompactNumber(metrics.totalIndexingTokens)} tokens)`,
                amount: metrics.year1Indexing,
                pct: idxPct,
                barClass: "bg-violet-600",
                dotClass: "bg-violet-600",
              },
              {
                label: "12-Month Vector DB Hosting & Reads",
                sub: `${vectorDb.name} (${metrics.vectorStorageGb.toFixed(2)} GB)`,
                amount: metrics.year1VectorDb,
                pct: vdbPct,
                barClass: "bg-emerald-500",
                dotClass: "bg-emerald-500",
              },
              {
                label: "12-Month LLM Retrieval & Synthesis",
                sub: `${llmModel.name} (${formatCompactNumber(monthlyQueries * 12)} annual answers)`,
                amount: metrics.year1LlmQueries,
                pct: llmPct,
                barClass: "bg-blue-600",
                dotClass: "bg-blue-600",
              },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-sm ${item.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="hidden text-[11px] text-slate-500 sm:inline dark:text-slate-400">
                      · {item.sub}
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    <span className="font-bold">{formatCurrency(item.amount)}</span>{" "}
                    <span className="text-[11px] text-slate-500">
                      ({item.pct.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-sm transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${Math.max(0.5, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 12-Month Cumulative Spend SVG Mini-Chart */}
          <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                12-Month Cumulative RAG Spend Trajectory
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                M1: {formatCurrency(monthlyProgression[0].cumulative)} → M12:{" "}
                {formatCurrency(monthlyProgression[11].cumulative)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-12 items-end gap-1.5 h-24 pt-2">
              {monthlyProgression.map((pt) => {
                const heightPct =
                  y1Denom > 0
                    ? Math.max(8, (pt.cumulative / y1Denom) * 100)
                    : 8;
                return (
                  <div
                    key={pt.monthNum}
                    className="flex h-full flex-col items-center justify-end gap-1"
                    title={`Month ${pt.monthNum}: ${formatCurrency(pt.cumulative)} cumulative`}
                  >
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-t bg-blue-600/85 transition-all hover:bg-blue-600 dark:bg-blue-500/80"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      M{pt.monthNum}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Embedding & Vector DB Quick Matrix */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div
            tabIndex={0}
            role="region"
            aria-label="Embedding models comparison for current corpus"
            className="overflow-x-auto rounded-xl"
          >
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <caption className="border-b border-slate-200 px-5 py-3 text-left dark:border-slate-800">
                <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">
                  Embedding model comparison for {docs.toLocaleString()} docs
                </span>
                <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                  Click any row to switch the active embedding model.
                </span>
              </caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Model
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    $/1M Tokens
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Dims
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Index Size
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Indexing Cost
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {pricingData.embeddingModels.map((m) => {
                  const idxCost =
                    (metrics.totalIndexingTokens / 1_000_000) * m.pricePer1M;
                  const gb =
                    (metrics.totalVectors * (m.dimensions * 4 + 512) * 1.35) /
                    (1024 * 1024 * 1024);
                  const active = m.id === embeddingModel.id;

                  return (
                    <tr
                      key={m.id}
                      onClick={() => setEmbedId(m.id)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? "bg-blue-50/80 dark:bg-blue-950/40"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <th
                        scope="row"
                        className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{m.name}</span>
                          {active && (
                            <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                              SELECTED
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {m.provider}
                        </div>
                      </th>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        ${m.pricePer1M.toFixed(3)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {m.dimensions}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {gb.toFixed(2)} GB
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(idxCost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
