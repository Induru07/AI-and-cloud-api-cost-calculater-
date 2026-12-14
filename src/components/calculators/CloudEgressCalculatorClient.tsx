"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Download,
  HardDrive,
  Link2,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import {
  calculateCloudStorageCost,
  formatCompactNumber,
  formatCurrency,
  pricingData,
} from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";

type DataUnit = "GB" | "TB";
type SortCol = "service" | "storage" | "egress" | "monthly" | "annual" | "vsR2";

const GB_PER_TB = 1024;

const DEFAULTS = {
  storageVal: 5,
  storageUnit: "TB" as DataUnit,
  egressVal: 15,
  egressUnit: "TB" as DataUnit,
  writeRequests: 500_000, // Class A PUT/LIST per month
  readRequests: 10_000_000, // Class B GET per month
  baselineId: "aws-s3-standard",
};

const PRESETS = [
  {
    label: "SaaS Assets & Uploads",
    storageVal: 1,
    storageUnit: "TB" as DataUnit,
    egressVal: 4,
    egressUnit: "TB" as DataUnit,
    writeRequests: 250_000,
    readRequests: 8_000_000,
  },
  {
    label: "AI Checkpoints & Datasets",
    storageVal: 20,
    storageUnit: "TB" as DataUnit,
    egressVal: 50,
    egressUnit: "TB" as DataUnit,
    writeRequests: 400_000,
    readRequests: 15_000_000,
  },
  {
    label: "Media & Video Delivery",
    storageVal: 10,
    storageUnit: "TB" as DataUnit,
    egressVal: 120,
    egressUnit: "TB" as DataUnit,
    writeRequests: 100_000,
    readRequests: 90_000_000,
  },
];

function clampNum(n: number, min: number, max: number, allowFloat = false) {
  if (!Number.isFinite(n)) return min;
  const clamped = Math.min(max, Math.max(min, n));
  return allowFloat ? Number(clamped.toFixed(2)) : Math.round(clamped);
}

const ALL_CLOUD_PROVIDER_IDS = pricingData.cloudStorageProviders.map(
  (p) => p.id
);

export function CloudEgressCalculatorClient({
  initialProviderIds,
  initialBaselineId,
}: {
  initialProviderIds?: string[];
  initialBaselineId?: string;
} = {}) {
  const defaultProviders =
    initialProviderIds && initialProviderIds.length > 0
      ? initialProviderIds
      : ALL_CLOUD_PROVIDER_IDS;
  const defaultBaseline = initialBaselineId ?? DEFAULTS.baselineId;

  const [storageVal, setStorageVal] = useState<number>(DEFAULTS.storageVal);
  const [storageUnit, setStorageUnit] = useState<DataUnit>(
    DEFAULTS.storageUnit
  );
  const [egressVal, setEgressVal] = useState<number>(DEFAULTS.egressVal);
  const [egressUnit, setEgressUnit] = useState<DataUnit>(DEFAULTS.egressUnit);
  const [writeRequests, setWriteRequests] = useState<number>(
    DEFAULTS.writeRequests
  );
  const [readRequests, setReadRequests] = useState<number>(
    DEFAULTS.readRequests
  );
  const [baselineId, setBaselineId] = useState<string>(defaultBaseline);
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultProviders);

  const [sortCol, setSortCol] = useState<SortCol>("monthly");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const storageId = useId();
  const egressId = useId();
  const writesId = useId();
  const readsId = useId();

  /* ---- Hydrate from URL query params ---- */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);

    const su: DataUnit = p.get("su") === "GB" ? "GB" : "TB";
    setStorageUnit(su);
    const sv = p.get("st");
    if (sv !== null && sv.trim() !== "" && Number.isFinite(Number(sv))) {
      setStorageVal(clampNum(Number(sv), 0, 10_000_000, true));
    } else if (su === "GB" && p.get("su") === "GB") {
      setStorageVal(DEFAULTS.storageVal * GB_PER_TB);
    }

    const eu: DataUnit = p.get("eu") === "GB" ? "GB" : "TB";
    setEgressUnit(eu);
    const ev = p.get("eg");
    if (ev !== null && ev.trim() !== "" && Number.isFinite(Number(ev))) {
      setEgressVal(clampNum(Number(ev), 0, 50_000_000, true));
    } else if (eu === "GB" && p.get("eu") === "GB") {
      setEgressVal(DEFAULTS.egressVal * GB_PER_TB);
    }

    const wr = p.get("wr");
    if (wr !== null && Number.isFinite(Number(wr))) {
      setWriteRequests(clampNum(Number(wr), 0, 10_000_000_000));
    }
    const rd = p.get("rd");
    if (rd !== null && Number.isFinite(Number(rd))) {
      setReadRequests(clampNum(Number(rd), 0, 100_000_000_000));
    }
    const base = p.get("base");
    if (
      base &&
      pricingData.cloudStorageProviders.some((prov) => prov.id === base)
    ) {
      setBaselineId(base);
    }
    const provs = p.get("providers");
    if (provs) {
      const parsed = provs
        .split(",")
        .filter((id) => ALL_CLOUD_PROVIDER_IDS.includes(id));
      if (parsed.length > 0) setSelectedIds(parsed);
    }

    setHydrated(true);
  }, []);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("st", String(storageVal));
    p.set("su", storageUnit);
    p.set("eg", String(egressVal));
    p.set("eu", egressUnit);
    p.set("wr", String(writeRequests));
    p.set("rd", String(readRequests));
    if (baselineId !== defaultBaseline) p.set("base", baselineId);
    if (selectedIds.length !== ALL_CLOUD_PROVIDER_IDS.length) {
      p.set("providers", selectedIds.join(","));
    }
    return p.toString();
  }, [
    storageVal,
    storageUnit,
    egressVal,
    egressUnit,
    writeRequests,
    readRequests,
    baselineId,
    defaultBaseline,
    selectedIds,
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

  /* ---- Normalized GB & Request Calculations ---- */
  const storageGb =
    storageUnit === "TB" ? storageVal * GB_PER_TB : storageVal;
  const monthlyEgressGb =
    egressUnit === "TB" ? egressVal * GB_PER_TB : egressVal;

  const allProviderResults = useMemo(() => {
    return pricingData.cloudStorageProviders.map((provider) => {
      const b = calculateCloudStorageCost(provider, {
        storageGb,
        monthlyEgressGb,
        monthlyClassAOpsThousands: writeRequests / 1000,
        monthlyClassBOpsThousands: readRequests / 1000,
      });
      return {
        provider,
        breakdown: b,
        monthly: b.totalMonthly,
        annual: b.totalMonthly * 12,
        isZeroEgress: provider.id === "cloudflare-r2",
      };
    });
  }, [storageGb, monthlyEgressGb, writeRequests, readRequests]);

  const providerResults = useMemo(() => {
    const filtered = allProviderResults.filter((r) =>
      selectedIds.includes(r.provider.id)
    );
    return filtered.length > 0 ? filtered : allProviderResults;
  }, [allProviderResults, selectedIds]);

  const byCost = useMemo(
    () => [...providerResults].sort((a, b) => a.monthly - b.monthly),
    [providerResults]
  );

  const r2Result =
    allProviderResults.find((r) => r.provider.id === "cloudflare-r2") ??
    byCost[0];
  const b2Result =
    allProviderResults.find((r) => r.provider.id === "backblaze-b2") ?? byCost[0];
  const baselineResult =
    allProviderResults.find((r) => r.provider.id === baselineId) ??
    providerResults[0];

  const cheapestZeroOrLowEgress =
    r2Result.annual <= b2Result.annual ? r2Result : b2Result;

  const annualSavingsToR2 = Math.max(
    0,
    baselineResult.annual - r2Result.annual
  );
  const annualSavingsPctToR2 =
    baselineResult.annual > 0
      ? (annualSavingsToR2 / baselineResult.annual) * 100
      : 0;

  const maxAnnual = Math.max(...providerResults.map((r) => r.annual), 0.01);

  const sortedTableRows = useMemo(() => {
    const dir = sortAsc ? 1 : -1;
    const collator = new Intl.Collator("en", {
      numeric: true,
      sensitivity: "base",
    });
    return [...providerResults].sort((a, b) => {
      switch (sortCol) {
        case "service":
          return dir * collator.compare(a.provider.service, b.provider.service);
        case "storage":
          return dir * (a.breakdown.storageCost - b.breakdown.storageCost);
        case "egress":
          return dir * (a.breakdown.egressCost - b.breakdown.egressCost);
        case "annual":
          return dir * (a.annual - b.annual);
        case "vsR2":
          return (
            dir *
            (a.annual - r2Result.annual - (b.annual - r2Result.annual))
          );
        default:
          return dir * (a.monthly - b.monthly);
      }
    });
  }, [providerResults, sortCol, sortAsc, r2Result.annual]);

  function handleSort(col: SortCol) {
    if (sortCol === col) setSortAsc((prev) => !prev);
    else {
      setSortCol(col);
      setSortAsc(true);
    }
  }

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
      flashStatus("Shareable cloud egress link copied");
    } catch {
      window.prompt("Copy shareable cloud egress link:", url);
    }
  }

  function downloadCsv() {
    const header = [
      "Provider",
      "Service",
      "Monthly Storage ($)",
      "Monthly Egress ($)",
      "Monthly Requests ($)",
      "Total Monthly ($)",
      "Total Annual ($)",
      "Annual Savings Using Cloudflare R2 ($)",
    ];
    const meta = [
      `# ${siteConfig.name} (${siteConfig.domain}) Cloud Storage & Egress Export — verified ${pricingData.lastUpdated}`,
      `# Stored: ${storageVal} ${storageUnit} (${storageGb.toFixed(0)} GB); Egress: ${egressVal} ${egressUnit}/mo (${monthlyEgressGb.toFixed(0)} GB); Writes: ${writeRequests}/mo; Reads: ${readRequests}/mo`,
    ];
    const rows = sortedTableRows.map((r) =>
      [
        r.provider.provider,
        r.provider.service,
        r.breakdown.storageCost.toFixed(2),
        r.breakdown.egressCost.toFixed(2),
        r.breakdown.operationsCost.toFixed(2),
        r.monthly.toFixed(2),
        r.annual.toFixed(2),
        Math.max(0, r.annual - r2Result.annual).toFixed(2),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [
      ...meta,
      header.map((h) => `"${h}"`).join(","),
      ...rows,
    ].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `cloud-egress-comparison-${pricingData.lastUpdated}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
    flashStatus("Downloaded cloud storage & egress CSV");
  }

  function resetAll() {
    setStorageVal(DEFAULTS.storageVal);
    setStorageUnit(DEFAULTS.storageUnit);
    setEgressVal(DEFAULTS.egressVal);
    setEgressUnit(DEFAULTS.egressUnit);
    setWriteRequests(DEFAULTS.writeRequests);
    setReadRequests(DEFAULTS.readRequests);
    setBaselineId(defaultBaseline);
    setSelectedIds(defaultProviders);
  }

  function toggleProviderId(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  }

  const sortIcon = (col: SortCol) =>
    sortCol !== col ? (
      <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
    ) : sortAsc ? (
      <ArrowUp className="h-3 w-3" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3" aria-hidden="true" />
    );

  const storageSliderMax = storageUnit === "TB" ? 250 : 250000;
  const egressSliderMax = egressUnit === "TB" ? 500 : 500000;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ============ Left Inputs Panel ============ */}
      <section
        aria-labelledby="cloud-inputs-heading"
        className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2
            id="cloud-inputs-heading"
            className="text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            Storage &amp; Egress Workload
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

        {/* Quick Presets */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setStorageVal(p.storageVal);
                setStorageUnit(p.storageUnit);
                setEgressVal(p.egressVal);
                setEgressUnit(p.egressUnit);
                setWriteRequests(p.writeRequests);
                setReadRequests(p.readRequests);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-700"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-5">
          {/* 1. Total Stored Data (GB or TB) */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={storageId}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Total stored data
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id={storageId}
                  type="number"
                  min={0}
                  step={storageUnit === "TB" ? 0.5 : 100}
                  value={storageVal}
                  onChange={(e) =>
                    setStorageVal(
                      clampNum(Number(e.target.value), 0, 10_000_000, true)
                    )
                  }
                  className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <div
                  role="radiogroup"
                  aria-label="Stored data unit"
                  className="grid grid-cols-2 rounded-md border border-slate-300 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {(["GB", "TB"] as DataUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      role="radio"
                      aria-checked={storageUnit === u}
                      onClick={() => {
                        if (u === storageUnit) return;
                        setStorageVal((prev) =>
                          u === "TB"
                            ? Number((prev / GB_PER_TB).toFixed(2))
                            : Math.round(prev * GB_PER_TB)
                        );
                        setStorageUnit(u);
                      }}
                      className={`rounded px-2 py-1 font-mono font-semibold transition-colors ${
                        storageUnit === u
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
            <input
              type="range"
              aria-label="Total stored data slider"
              min={0}
              max={storageSliderMax}
              step={storageUnit === "TB" ? 1 : 500}
              value={Math.min(storageSliderMax, storageVal)}
              onChange={(e) => setStorageVal(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer"
            />
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              = {Math.round(storageGb).toLocaleString()} GB average monthly
              footprint
            </p>
          </div>

          {/* 2. Monthly Outbound Data Transfer / Egress (GB or TB) */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={egressId}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Monthly outbound egress
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id={egressId}
                  type="number"
                  min={0}
                  step={egressUnit === "TB" ? 0.5 : 250}
                  value={egressVal}
                  onChange={(e) =>
                    setEgressVal(
                      clampNum(Number(e.target.value), 0, 50_000_000, true)
                    )
                  }
                  className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <div
                  role="radiogroup"
                  aria-label="Outbound egress unit"
                  className="grid grid-cols-2 rounded-md border border-slate-300 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {(["GB", "TB"] as DataUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      role="radio"
                      aria-checked={egressUnit === u}
                      onClick={() => {
                        if (u === egressUnit) return;
                        setEgressVal((prev) =>
                          u === "TB"
                            ? Number((prev / GB_PER_TB).toFixed(2))
                            : Math.round(prev * GB_PER_TB)
                        );
                        setEgressUnit(u);
                      }}
                      className={`rounded px-2 py-1 font-mono font-semibold transition-colors ${
                        egressUnit === u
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
            <input
              type="range"
              aria-label="Monthly outbound egress slider"
              min={0}
              max={egressSliderMax}
              step={egressUnit === "TB" ? 1 : 1000}
              value={Math.min(egressSliderMax, egressVal)}
              onChange={(e) => setEgressVal(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer"
            />
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              = {Math.round(monthlyEgressGb).toLocaleString()} GB/month internet
              transfer
            </p>
          </div>

          {/* 3. Monthly Read & Write Requests */}
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={writesId}
                  className="font-semibold text-slate-700 dark:text-slate-300"
                >
                  Monthly write requests (PUT/LIST)
                </label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {formatCompactNumber(writeRequests)}
                </span>
              </div>
              <input
                id={writesId}
                type="number"
                min={0}
                step={50000}
                value={writeRequests}
                onChange={(e) =>
                  setWriteRequests(
                    clampNum(Number(e.target.value), 0, 10_000_000_000)
                  )
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={readsId}
                  className="font-semibold text-slate-700 dark:text-slate-300"
                >
                  Monthly read requests (GET/HEAD)
                </label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {formatCompactNumber(readRequests)}
                </span>
              </div>
              <input
                id={readsId}
                type="number"
                min={0}
                step={500000}
                value={readRequests}
                onChange={(e) =>
                  setReadRequests(
                    clampNum(Number(e.target.value), 0, 100_000_000_000)
                  )
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {/* 4. Baseline Provider & Provider Filter Checkboxes */}
          <div>
            <label
              htmlFor="baseline-provider-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Current / baseline provider (for savings math)
            </label>
            <select
              id="baseline-provider-select"
              value={baselineId}
              onChange={(e) => setBaselineId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {pricingData.cloudStorageProviders
                .filter((p) => p.id !== "cloudflare-r2")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.service}
                  </option>
                ))}
            </select>
          </div>

          <fieldset>
            <div className="flex items-center justify-between">
              <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Compared providers
              </legend>
              {selectedIds.length < ALL_CLOUD_PROVIDER_IDS.length && (
                <button
                  type="button"
                  onClick={() => setSelectedIds(ALL_CLOUD_PROVIDER_IDS)}
                  className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Show all 6
                </button>
              )}
            </div>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5">
              {pricingData.cloudStorageProviders.map((prov) => (
                <label
                  key={prov.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 has-[:checked]:border-blue-300 has-[:checked]:bg-blue-50/60 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:has-[:checked]:border-blue-800 dark:has-[:checked]:bg-blue-950/40"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(prov.id)}
                    onChange={() => toggleProviderId(prov.id)}
                    className="h-3.5 w-3.5 rounded border-slate-300"
                  />
                  <span className="truncate">{prov.service}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Share & CSV */}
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

      {/* ============ Right Results Panel ============ */}
      <section
        aria-labelledby="cloud-results-heading"
        className="space-y-6 lg:col-span-8"
      >
        <h2 id="cloud-results-heading" className="sr-only">
          Cloud storage and egress cost comparison
        </h2>

        {/* Zero-Egress Annual Savings Banner + KPI Cards */}
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-5 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/35">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <TrendingDown className="h-4 w-4" aria-hidden="true" />
                Zero-Egress Annual Savings vs. {baselineResult.provider.service}
              </div>
              <p className="mt-1 text-xs text-emerald-900/90 dark:text-emerald-200/90">
                Migrating {storageVal} {storageUnit} stored + {egressVal}{" "}
                {egressUnit}/mo egress from{" "}
                <strong>{baselineResult.provider.service}</strong> (
                <span className="font-mono tabular-nums">
                  {formatCurrency(baselineResult.annual)}/yr
                </span>
                ) to <strong>Cloudflare R2 ($0 egress)</strong> (
                <span className="font-mono tabular-nums">
                  {formatCurrency(r2Result.annual)}/yr
                </span>
                ) eliminates{" "}
                <span className="font-mono font-semibold tabular-nums">
                  {formatCurrency(baselineResult.breakdown.egressCost * 12)}/yr
                </span>{" "}
                in bandwidth fees.
              </p>
            </div>
            <div className="shrink-0 rounded-lg border border-emerald-300/80 bg-white px-4 py-3 text-right dark:border-emerald-800 dark:bg-slate-900">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Exact Annual Savings
              </div>
              <div className="font-mono text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">
                {formatCurrency(annualSavingsToR2)}/yr
              </div>
              <div className="font-mono text-[11px] font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                {annualSavingsPctToR2.toFixed(1)}% cost reduction
              </div>
            </div>
          </div>
        </div>

        {/* 3 Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Cloudflare R2 ($0 Egress)
            </div>
            <div className="mt-1.5 font-mono text-xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(r2Result.monthly)}/mo
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatCurrency(r2Result.annual)}/year • $0.00 egress
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              Backblaze B2 (3× Free Egress)
            </div>
            <div className="mt-1.5 font-mono text-xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(b2Result.monthly)}/mo
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatCurrency(b2Result.annual)}/year • $0.006/GB storage
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
              Lowest Overall TCO
            </div>
            <div className="mt-1.5 font-mono text-xl font-extrabold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(cheapestZeroOrLowEgress.monthly)}/mo
            </div>
            <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {byCost[0]?.provider.service}
            </div>
          </div>
        </div>

        {/* Stacked Annual Cost Comparison Chart (Storage vs Egress vs Requests) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Annual Cost Breakdown by Provider (Storage vs. Egress vs. Requests)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Notice how outbound bandwidth dominates hyperscaler bills while
                Cloudflare R2 remains flat.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                Storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                Outbound Egress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />
                API Requests
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {byCost.map((r) => {
              const storageAnnual = r.breakdown.storageCost * 12;
              const egressAnnual = r.breakdown.egressCost * 12;
              const opsAnnual = r.breakdown.operationsCost * 12;

              const storagePct = (storageAnnual / maxAnnual) * 100;
              const egressPct = (egressAnnual / maxAnnual) * 100;
              const opsPct = (opsAnnual / maxAnnual) * 100;

              return (
                <div key={r.provider.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {r.provider.service}
                      </span>
                      {r.isZeroEgress && (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          $0 EGRESS
                        </span>
                      )}
                    </div>
                    <div className="font-mono tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatCurrency(r.monthly)}/mo ·{" "}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(r.annual)}/yr
                      </span>
                    </div>
                  </div>

                  <div className="flex h-3.5 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-800">
                    <div
                      className="bg-blue-600 transition-all duration-300"
                      style={{
                        width: `${storageAnnual > 0 ? Math.max(0.6, storagePct) : 0}%`,
                      }}
                      title={`Annual Storage: ${formatCurrency(storageAnnual)}`}
                    />
                    <div
                      className="bg-amber-500 transition-all duration-300"
                      style={{
                        width: `${egressAnnual > 0 ? Math.max(0.6, egressPct) : 0}%`,
                      }}
                      title={`Annual Egress: ${formatCurrency(egressAnnual)}`}
                    />
                    <div
                      className="bg-violet-500 transition-all duration-300"
                      style={{
                        width: `${opsAnnual > 0 ? Math.max(0.4, opsPct) : 0}%`,
                      }}
                      title={`Annual Requests: ${formatCurrency(opsAnnual)}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Side-by-Side Monthly & Annual Sortable Comparison Table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="cloud-table-caption"
            className="overflow-x-auto rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <caption
                id="cloud-table-caption"
                className="border-b border-slate-200 px-5 py-3 text-left dark:border-slate-800"
              >
                <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">
                  Side-by-Side Monthly &amp; Annual Cloud Egress Comparison
                </span>
                <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                  {storageVal} {storageUnit} stored · {egressVal} {egressUnit}/mo
                  egress · {formatCompactNumber(writeRequests)} writes &amp;{" "}
                  {formatCompactNumber(readRequests)} reads/mo
                </span>
              </caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                <tr>
                  {(
                    [
                      { key: "service", label: "Provider & Service", right: false },
                      { key: "storage", label: "Storage / mo", right: true },
                      { key: "egress", label: "Egress / mo", right: true },
                      { key: "monthly", label: "Monthly Total", right: true },
                      { key: "annual", label: "Annual Total", right: true },
                      { key: "vsR2", label: "R2 Annual Savings", right: true },
                    ] as { key: SortCol; label: string; right: boolean }[]
                  ).map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={
                        sortCol === col.key
                          ? sortAsc
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                      className="p-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        aria-description="Sortable"
                        className={`flex w-full items-center gap-1 px-4 py-3 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-200 ${
                          col.right ? "justify-end text-right" : "text-left"
                        }`}
                      >
                        {col.label}
                        {sortIcon(col.key)}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {sortedTableRows.map((r) => {
                  const savingsVsR2 = Math.max(0, r.annual - r2Result.annual);
                  const isLowest = r.provider.id === byCost[0]?.provider.id;

                  return (
                    <tr
                      key={r.provider.id}
                      className={`transition-colors ${
                        r.isZeroEgress
                          ? "bg-emerald-50/40 hover:bg-emerald-50/80 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{r.provider.service}</span>
                          {isLowest && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              LOWEST
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] font-normal text-slate-500 tabular-nums dark:text-slate-400">
                          ${r.provider.storagePerGbMonth}/GB-mo · eff. egress $
                          {r.breakdown.effectivePerGbEgress.toFixed(3)}/GB
                        </div>
                      </th>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCurrency(r.breakdown.storageCost)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCurrency(r.breakdown.egressCost)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(r.monthly)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(r.annual)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {r.isZeroEgress ? (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            Baseline $0 Egress
                          </span>
                        ) : savingsVsR2 > 0 ? (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            Save {formatCurrency(savingsVsR2)}/yr
                          </span>
                        ) : (
                          <span className="text-slate-500">$0.00</span>
                        )}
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
