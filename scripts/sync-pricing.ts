import fs from "node:fs/promises";
import path from "node:path";

/**
 * Automated Weekly LLM Pricing Sync Pipeline
 *
 * 1. Fetches live public LLM pricing from OpenRouter (`https://openrouter.ai/api/v1/models`)
 *    with automatic fallback to LiteLLM's public `model_prices_and_context_window.json`.
 * 2. Maps a curated whitelist of flagship & budget models (OpenAI, Anthropic, Google Gemini, DeepSeek)
 *    into `/src/data/pricing.json`, converting per-token USD rates into USD per 1M tokens.
 * 3. Strictly preserves non-LLM sections (`embeddingModels`, `cloudStorageProviders`, `vectorDbTiers`) untouched.
 * 4. Validates all numeric fields (finite, positive, non-NaN, valid contextWindow) and exits non-zero on failure.
 * 5. Only updates `lastUpdated` and writes to disk when at least one model price or context window actually changed.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/models";
const LITELLM_FALLBACK_URL =
  "https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json";

const PRICING_FILE_PATH = path.resolve(
  process.cwd(),
  "src/data/pricing.json"
);

interface LLMModelEntry {
  id: string;
  provider: string;
  name: string;
  category: string;
  inputPer1M: number;
  cachedInputPer1M: number;
  outputPer1M: number;
  contextWindow: number;
  batchDiscountPercent: number;
  notes: string;
}

interface PricingFileSchema {
  lastUpdated: string;
  llmModels: LLMModelEntry[];
  embeddingModels: unknown[];
  cloudStorageProviders: unknown[];
  vectorDbTiers?: unknown[];
  [key: string]: unknown;
}

interface WhitelistMapping {
  /** Target `id` inside `/src/data/pricing.json` */
  localId: string;
  /** Candidate model IDs on OpenRouter (first match wins) */
  openRouterIds: string[];
  /** Candidate model keys in LiteLLM JSON (first match wins) */
  liteLlmKeys: string[];
  /**
   * Default cached-input ratio relative to `inputPer1M` when upstream feed omits explicit cache read price
   * (e.g., 0.5 = 50% off on OpenAI GPT-4o, 0.25 = 75% off on GPT-4.1 & Gemini, 0.10 = 90% off on Anthropic).
   */
  defaultCacheRatio: number;
}

const CURATED_WHITELIST: WhitelistMapping[] = [
  // OpenAI
  {
    localId: "openai-gpt-4o",
    openRouterIds: ["openai/gpt-4o", "openai/gpt-4o-2024-11-20"],
    liteLlmKeys: ["gpt-4o", "openai/gpt-4o"],
    defaultCacheRatio: 0.5,
  },
  {
    localId: "openai-gpt-4o-mini",
    openRouterIds: ["openai/gpt-4o-mini"],
    liteLlmKeys: ["gpt-4o-mini", "openai/gpt-4o-mini"],
    defaultCacheRatio: 0.5,
  },
  {
    localId: "openai-o3-mini",
    openRouterIds: ["openai/o3-mini"],
    liteLlmKeys: ["o3-mini", "openai/o3-mini"],
    defaultCacheRatio: 0.5,
  },
  {
    localId: "openai-gpt-4.1",
    openRouterIds: ["openai/gpt-4.1"],
    liteLlmKeys: ["gpt-4.1", "openai/gpt-4.1"],
    defaultCacheRatio: 0.25,
  },
  {
    localId: "openai-gpt-4.1-mini",
    openRouterIds: ["openai/gpt-4.1-mini"],
    liteLlmKeys: ["gpt-4.1-mini", "openai/gpt-4.1-mini"],
    defaultCacheRatio: 0.25,
  },

  // Anthropic
  {
    localId: "anthropic-claude-3-7-sonnet",
    openRouterIds: ["anthropic/claude-3.7-sonnet"],
    liteLlmKeys: [
      "claude-3-7-sonnet-latest",
      "claude-3-7-sonnet-20250219",
      "anthropic/claude-3-7-sonnet-20250219",
      "anthropic.claude-3-7-sonnet-20250219-v1:0",
    ],
    defaultCacheRatio: 0.1,
  },
  {
    localId: "anthropic-claude-3-5-haiku",
    openRouterIds: [
      "anthropic/claude-3.5-haiku",
      "anthropic/claude-3-5-haiku",
    ],
    liteLlmKeys: [
      "claude-3-5-haiku-latest",
      "claude-3-5-haiku-20241022",
      "anthropic/claude-3-5-haiku-20241022",
      "anthropic.claude-3-5-haiku-20241022-v1:0",
    ],
    defaultCacheRatio: 0.1,
  },
  {
    localId: "anthropic-claude-opus-4",
    openRouterIds: ["anthropic/claude-opus-4"],
    liteLlmKeys: [
      "claude-opus-4-20250514",
      "claude-4-opus",
      "anthropic/claude-opus-4-20250514",
      "anthropic.claude-opus-4-20250514-v1:0",
    ],
    defaultCacheRatio: 0.1,
  },

  // Google Gemini
  {
    localId: "google-gemini-2-5-pro",
    openRouterIds: [
      "google/gemini-2.5-pro",
      "google/gemini-2.5-pro-preview",
    ],
    liteLlmKeys: [
      "gemini/gemini-2.5-pro",
      "gemini-2.5-pro",
      "vertex_ai/gemini-2.5-pro",
    ],
    defaultCacheRatio: 0.25,
  },
  {
    localId: "google-gemini-2-5-flash",
    openRouterIds: [
      "google/gemini-2.5-flash",
      "google/gemini-2.5-flash-preview",
    ],
    liteLlmKeys: [
      "gemini/gemini-2.5-flash",
      "gemini-2.5-flash",
      "vertex_ai/gemini-2.5-flash",
    ],
    defaultCacheRatio: 0.25,
  },
  {
    localId: "google-gemini-2-0-flash-lite",
    openRouterIds: ["google/gemini-2.0-flash-lite-001", "google/gemini-2.0-flash-lite"],
    liteLlmKeys: [
      "gemini/gemini-2.0-flash-lite",
      "gemini-2.0-flash-lite",
      "gemini/gemini-2.0-flash-lite-001",
      "vertex_ai/gemini-2.0-flash-lite-001",
    ],
    defaultCacheRatio: 0.25,
  },

  // DeepSeek
  {
    localId: "deepseek-v3",
    openRouterIds: ["deepseek/deepseek-chat", "deepseek/deepseek-chat-v3-0324"],
    liteLlmKeys: ["deepseek/deepseek-chat", "deepseek-chat"],
    defaultCacheRatio: 0.259, // ~$0.07 / $0.27
  },
  {
    localId: "deepseek-r1",
    openRouterIds: ["deepseek/deepseek-r1"],
    liteLlmKeys: ["deepseek/deepseek-reasoner", "deepseek-reasoner", "deepseek/deepseek-r1"],
    defaultCacheRatio: 0.255, // ~$0.14 / $0.55
  },
];

interface UpstreamRate {
  source: "openrouter" | "litellm";
  upstreamId: string;
  inputPer1M: number;
  outputPer1M: number;
  cachedInputPer1M?: number;
  contextWindow?: number;
}

interface OpenRouterModel {
  id: string;
  context_length?: number;
  top_provider?: { context_length?: number };
  pricing?: {
    prompt?: string | number;
    completion?: string | number;
    input_cache_read?: string | number;
  };
}

interface LiteLlmEntry {
  input_cost_per_token?: number;
  output_cost_per_token?: number;
  cache_read_input_token_cost?: number;
  max_input_tokens?: number;
  max_tokens?: number;
}

function roundPrice(per1M: number): number {
  // Round cleanly to at most 5 decimal places to avoid floating-point noise (e.g. 0.30000000000000004)
  return Number(per1M.toFixed(5));
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 20_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "CloudCostSol-PricingSync/1.0 (+https://cloudcostsol.tech)",
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText} from ${url}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function loadOpenRouterMap(): Promise<Map<string, OpenRouterModel> | null> {
  try {
    const payload = await fetchJsonWithTimeout<{ data?: OpenRouterModel[] }>(
      OPENROUTER_URL
    );
    if (!payload || !Array.isArray(payload.data) || payload.data.length === 0) {
      throw new Error("OpenRouter payload missing `data` array");
    }
    const map = new Map<string, OpenRouterModel>();
    for (const item of payload.data) {
      if (item && typeof item.id === "string") {
        map.set(item.id, item);
      }
    }
    console.log(`[sync-pricing] Loaded ${map.size} models from OpenRouter.`);
    return map;
  } catch (err) {
    console.warn(
      `[sync-pricing] OpenRouter fetch failed (${(err as Error).message}). Will use LiteLLM fallback.`
    );
    return null;
  }
}

async function loadLiteLlmMap(): Promise<Record<string, LiteLlmEntry> | null> {
  try {
    const payload = await fetchJsonWithTimeout<Record<string, LiteLlmEntry>>(
      LITELLM_FALLBACK_URL
    );
    if (!payload || typeof payload !== "object") {
      throw new Error("LiteLLM payload is not a JSON object");
    }
    console.log(
      `[sync-pricing] Loaded ${Object.keys(payload).length} entries from LiteLLM fallback.`
    );
    return payload;
  } catch (err) {
    console.warn(
      `[sync-pricing] LiteLLM fetch failed (${(err as Error).message}).`
    );
    return null;
  }
}

function extractFromOpenRouter(
  map: Map<string, OpenRouterModel>,
  candidates: string[]
): UpstreamRate | null {
  for (const candidate of candidates) {
    const found = map.get(candidate);
    if (!found?.pricing) continue;

    const promptPerToken = Number(found.pricing.prompt);
    const completionPerToken = Number(found.pricing.completion);

    // Reject free/placeholder/invalid zero or negative router entries
    if (
      !Number.isFinite(promptPerToken) ||
      !Number.isFinite(completionPerToken) ||
      promptPerToken <= 0 ||
      completionPerToken <= 0
    ) {
      continue;
    }

    const inputPer1M = roundPrice(promptPerToken * 1_000_000);
    const outputPer1M = roundPrice(completionPerToken * 1_000_000);

    let cachedInputPer1M: number | undefined;
    if (found.pricing.input_cache_read !== undefined) {
      const cachePerToken = Number(found.pricing.input_cache_read);
      if (Number.isFinite(cachePerToken) && cachePerToken > 0) {
        cachedInputPer1M = roundPrice(cachePerToken * 1_000_000);
      }
    }

    const ctx =
      found.top_provider?.context_length ?? found.context_length ?? undefined;

    return {
      source: "openrouter",
      upstreamId: candidate,
      inputPer1M,
      outputPer1M,
      cachedInputPer1M,
      contextWindow:
        typeof ctx === "number" && Number.isFinite(ctx) && ctx >= 1024
          ? Math.round(ctx)
          : undefined,
    };
  }
  return null;
}

function extractFromLiteLlm(
  record: Record<string, LiteLlmEntry>,
  candidates: string[]
): UpstreamRate | null {
  for (const key of candidates) {
    const found = record[key];
    if (!found) continue;

    const promptPerToken = Number(found.input_cost_per_token);
    const completionPerToken = Number(found.output_cost_per_token);

    if (
      !Number.isFinite(promptPerToken) ||
      !Number.isFinite(completionPerToken) ||
      promptPerToken <= 0 ||
      completionPerToken <= 0
    ) {
      continue;
    }

    const inputPer1M = roundPrice(promptPerToken * 1_000_000);
    const outputPer1M = roundPrice(completionPerToken * 1_000_000);

    let cachedInputPer1M: number | undefined;
    if (found.cache_read_input_token_cost !== undefined) {
      const cachePerToken = Number(found.cache_read_input_token_cost);
      if (Number.isFinite(cachePerToken) && cachePerToken > 0) {
        cachedInputPer1M = roundPrice(cachePerToken * 1_000_000);
      }
    }

    const ctx = found.max_input_tokens ?? found.max_tokens;
    return {
      source: "litellm",
      upstreamId: key,
      inputPer1M,
      outputPer1M,
      cachedInputPer1M,
      contextWindow:
        typeof ctx === "number" && Number.isFinite(ctx) && ctx >= 1024
          ? Math.round(ctx)
          : undefined,
    };
  }
  return null;
}

function validateModelEntry(model: LLMModelEntry): void {
  const errors: string[] = [];

  if (!model.id || typeof model.id !== "string") errors.push("missing id");
  if (!model.provider || typeof model.provider !== "string")
    errors.push("missing provider");
  if (!model.name || typeof model.name !== "string") errors.push("missing name");

  const checkPositiveNumber = (
    field: keyof LLMModelEntry,
    min: number,
    max: number
  ) => {
    const val = model[field];
    if (
      typeof val !== "number" ||
      Number.isNaN(val) ||
      !Number.isFinite(val) ||
      val <= min ||
      val > max
    ) {
      errors.push(`invalid ${String(field)}=${String(val)} (expected (${min}, ${max}])`);
    }
  };

  // Prices per 1M tokens must be strictly > $0 and <= $1,000/1M sanity ceiling
  checkPositiveNumber("inputPer1M", 0, 1000);
  checkPositiveNumber("cachedInputPer1M", 0, 1000);
  checkPositiveNumber("outputPer1M", 0, 1000);

  if (model.cachedInputPer1M > model.inputPer1M) {
    errors.push(
      `cachedInputPer1M (${model.cachedInputPer1M}) cannot exceed inputPer1M (${model.inputPer1M})`
    );
  }

  // Context window must be an integer >= 2,048 and <= 20,000,000
  if (
    typeof model.contextWindow !== "number" ||
    !Number.isInteger(model.contextWindow) ||
    model.contextWindow < 2048 ||
    model.contextWindow > 20_000_000
  ) {
    errors.push(`invalid contextWindow=${String(model.contextWindow)}`);
  }

  if (
    typeof model.batchDiscountPercent !== "number" ||
    Number.isNaN(model.batchDiscountPercent) ||
    model.batchDiscountPercent < 0 ||
    model.batchDiscountPercent > 90
  ) {
    errors.push(
      `invalid batchDiscountPercent=${String(model.batchDiscountPercent)}`
    );
  }

  if (errors.length > 0) {
    throw new Error(
      `Validation failed for model "${model.id}": ${errors.join("; ")}`
    );
  }
}

async function main() {
  const rawContent = await fs.readFile(PRICING_FILE_PATH, "utf-8");
  const currentData = JSON.parse(rawContent) as PricingFileSchema;

  if (!Array.isArray(currentData.llmModels)) {
    throw new Error("Invalid pricing.json: `llmModels` array is missing.");
  }
  if (!Array.isArray(currentData.embeddingModels)) {
    throw new Error("Invalid pricing.json: `embeddingModels` array is missing.");
  }
  if (!Array.isArray(currentData.cloudStorageProviders)) {
    throw new Error(
      "Invalid pricing.json: `cloudStorageProviders` array is missing."
    );
  }

  // Snapshot non-LLM sections to guarantee byte-for-byte preservation
  const preservedEmbeddingsSnapshot = JSON.stringify(
    currentData.embeddingModels
  );
  const preservedCloudSnapshot = JSON.stringify(
    currentData.cloudStorageProviders
  );
  const preservedVectorDbSnapshot = JSON.stringify(
    currentData.vectorDbTiers ?? []
  );

  const openRouterMap = await loadOpenRouterMap();
  // Load LiteLLM either if OpenRouter failed OR as per-model fallback when a whitelisted SKU isn't on OpenRouter
  const liteLlmMap = await loadLiteLlmMap();

  if (!openRouterMap && !liteLlmMap) {
    throw new Error(
      "Both OpenRouter and LiteLLM upstream pricing endpoints failed to load."
    );
  }

  const whitelistById = new Map<string, WhitelistMapping>(
    CURATED_WHITELIST.map((w) => [w.localId, w])
  );

  let matchedCount = 0;
  let changedCount = 0;
  const changeLogs: string[] = [];

  const updatedLlmModels: LLMModelEntry[] = currentData.llmModels.map(
    (existing) => {
      const mapping = whitelistById.get(existing.id);
      if (!mapping) {
        // Non-whitelisted model (e.g., hosted Llama providers): validate and keep untouched
        validateModelEntry(existing);
        return existing;
      }

      const upstream =
        (openRouterMap
          ? extractFromOpenRouter(openRouterMap, mapping.openRouterIds)
          : null) ??
        (liteLlmMap
          ? extractFromLiteLlm(liteLlmMap, mapping.liteLlmKeys)
          : null);

      if (!upstream) {
        console.warn(
          `[sync-pricing] Warning: No upstream match found for whitelisted model "${existing.id}". Keeping existing verified entry.`
        );
        validateModelEntry(existing);
        return existing;
      }

      matchedCount += 1;

      const nextInput = upstream.inputPer1M;
      const nextOutput = upstream.outputPer1M;

      // Determine cached input rate:
      // 1. Prefer explicit upstream cache read cost if provided and <= nextInput.
      // 2. Otherwise, if inputPer1M did NOT change, keep our manually verified cachedInputPer1M.
      // 3. If inputPer1M changed and upstream omitted cache price, scale proportionally by defaultCacheRatio.
      let nextCached: number;
      if (
        upstream.cachedInputPer1M !== undefined &&
        upstream.cachedInputPer1M <= nextInput
      ) {
        nextCached = upstream.cachedInputPer1M;
      } else if (nextInput === existing.inputPer1M) {
        nextCached = existing.cachedInputPer1M;
      } else {
        nextCached = roundPrice(
          Math.min(nextInput, nextInput * mapping.defaultCacheRatio)
        );
      }

      const nextContext = upstream.contextWindow ?? existing.contextWindow;

      const candidate: LLMModelEntry = {
        ...existing,
        inputPer1M: nextInput,
        cachedInputPer1M: nextCached,
        outputPer1M: nextOutput,
        contextWindow: nextContext,
      };

      // Validate strictly BEFORE accepting
      validateModelEntry(candidate);

      const priceOrCtxChanged =
        candidate.inputPer1M !== existing.inputPer1M ||
        candidate.cachedInputPer1M !== existing.cachedInputPer1M ||
        candidate.outputPer1M !== existing.outputPer1M ||
        candidate.contextWindow !== existing.contextWindow;

      if (priceOrCtxChanged) {
        changedCount += 1;
        changeLogs.push(
          `  • ${existing.id} (${upstream.source}:${upstream.upstreamId}): ` +
            `in $${existing.inputPer1M} -> $${candidate.inputPer1M}, ` +
            `cache $${existing.cachedInputPer1M} -> $${candidate.cachedInputPer1M}, ` +
            `out $${existing.outputPer1M} -> $${candidate.outputPer1M}, ` +
            `ctx ${existing.contextWindow} -> ${candidate.contextWindow}`
        );
      }

      return candidate;
    }
  );

  if (matchedCount === 0) {
    throw new Error(
      "Safety abort: 0 whitelisted models matched upstream feeds. Refusing to proceed."
    );
  }

  // Assert non-LLM sections remained 100% untouched
  if (
    JSON.stringify(currentData.embeddingModels) !==
      preservedEmbeddingsSnapshot ||
    JSON.stringify(currentData.cloudStorageProviders) !==
      preservedCloudSnapshot ||
    JSON.stringify(currentData.vectorDbTiers ?? []) !==
      preservedVectorDbSnapshot
  ) {
    throw new Error(
      "Safety abort: Non-LLM sections were unexpectedly mutated."
    );
  }

  if (changedCount === 0) {
    console.log(
      `[sync-pricing] Checked ${matchedCount}/${CURATED_WHITELIST.length} whitelisted models. No pricing changes detected; keeping lastUpdated=${currentData.lastUpdated}.`
    );
    return;
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const nextData: PricingFileSchema = {
    ...currentData,
    lastUpdated: todayIso,
    llmModels: updatedLlmModels,
  };

  await fs.writeFile(
    PRICING_FILE_PATH,
    `${JSON.stringify(nextData, null, 2)}\n`,
    "utf-8"
  );

  console.log(
    `[sync-pricing] Updated ${changedCount} model(s) and set lastUpdated=${todayIso}:\n${changeLogs.join("\n")}`
  );
}

main().catch((err) => {
  console.error(`[sync-pricing] FATAL: ${(err as Error).message}`);
  process.exit(1);
});
