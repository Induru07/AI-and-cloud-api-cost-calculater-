import rawPricing from "@/data/pricing.json";

export interface LLMModelPricing {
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

export interface EmbeddingModelPricing {
  id: string;
  provider: string;
  name: string;
  pricePer1M: number;
  dimensions: number;
  maxTokens: number;
  batchDiscountPercent: number;
  notes: string;
}

export interface EgressTier {
  upToGb: number | null;
  pricePerGb: number;
  label: string;
}

export interface CloudStorageProvider {
  id: string;
  provider: string;
  service: string;
  region: string;
  storagePerGbMonth: number;
  freeStorageGb: number;
  freeEgressGb: number;
  freeEgressStorageMultiplier?: number;
  egressTiers: EgressTier[];
  classAOpsPer10k: number;
  classBOpsPer10k: number;
  notes: string;
}

export interface VectorDbTierPricing {
  id: string;
  provider: string;
  name: string;
  storagePerGbMonth: number;
  baseMonthly: number;
  readUnitsPer1M: number;
  writeUnitsPer1M: number;
  notes: string;
}

export interface PricingDatabase {
  lastUpdated: string;
  llmModels: LLMModelPricing[];
  embeddingModels: EmbeddingModelPricing[];
  cloudStorageProviders: CloudStorageProvider[];
  vectorDbTiers: VectorDbTierPricing[];
}

export const pricingData: PricingDatabase = rawPricing as PricingDatabase;

export interface LLMCostParams {
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  requestsPerDay: number;
  daysPerMonth?: number;
  cacheHitRatioPercent?: number; // 0 to 100
  useBatchApi?: boolean;
}

export interface LLMCostBreakdown {
  freshInputCostMonthly: number;
  cachedInputCostMonthly: number;
  outputCostMonthly: number;
  totalMonthly: number;
  costPerRequest: number;
  costPer1kRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
}

export function calculateLLMCost(
  model: LLMModelPricing,
  params: LLMCostParams
): LLMCostBreakdown {
  const days = params.daysPerMonth ?? 30;
  const monthlyRequests = Math.max(0, params.requestsPerDay) * days;
  const monthlyInputTokens =
    Math.max(0, params.inputTokensPerRequest) * monthlyRequests;
  const monthlyOutputTokens =
    Math.max(0, params.outputTokensPerRequest) * monthlyRequests;

  const cacheRatio = Math.min(
    1,
    Math.max(0, (params.cacheHitRatioPercent ?? 0) / 100)
  );

  const freshInputTokens = monthlyInputTokens * (1 - cacheRatio);
  const cachedInputTokens = monthlyInputTokens * cacheRatio;

  const batchMultiplier = params.useBatchApi
    ? 1 - model.batchDiscountPercent / 100
    : 1;

  // Note: Providers typically apply either Batch API discount OR real-time prompt caching.
  // When Batch API is toggled, fresh input & output get the batch discount, while cached input uses the lower of cached rate or batch input rate.
  const effectiveFreshInputRate = model.inputPer1M * batchMultiplier;
  const effectiveCachedInputRate = params.useBatchApi
    ? Math.min(model.cachedInputPer1M, effectiveFreshInputRate)
    : model.cachedInputPer1M;
  const effectiveOutputRate = model.outputPer1M * batchMultiplier;

  const freshInputCostMonthly =
    (freshInputTokens / 1_000_000) * effectiveFreshInputRate;
  const cachedInputCostMonthly =
    (cachedInputTokens / 1_000_000) * effectiveCachedInputRate;
  const outputCostMonthly =
    (monthlyOutputTokens / 1_000_000) * effectiveOutputRate;

  const totalMonthly =
    freshInputCostMonthly + cachedInputCostMonthly + outputCostMonthly;
  const costPerRequest =
    monthlyRequests > 0 ? totalMonthly / monthlyRequests : 0;
  const costPer1kRequests = costPerRequest * 1000;

  return {
    freshInputCostMonthly,
    cachedInputCostMonthly,
    outputCostMonthly,
    totalMonthly,
    costPerRequest,
    costPer1kRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
  };
}

export interface CloudCostParams {
  storageGb: number;
  monthlyEgressGb: number;
  monthlyClassAOpsThousands?: number; // PUT/LIST in thousands
  monthlyClassBOpsThousands?: number; // GET in thousands
}

export interface CloudCostBreakdown {
  storageCost: number;
  egressCost: number;
  operationsCost: number;
  totalMonthly: number;
  effectivePerGbEgress: number;
  billableEgressGb: number;
}

export function calculateCloudStorageCost(
  provider: CloudStorageProvider,
  params: CloudCostParams
): CloudCostBreakdown {
  const storageGb = Math.max(0, params.storageGb);
  const egressGb = Math.max(0, params.monthlyEgressGb);
  const classAThousands = Math.max(0, params.monthlyClassAOpsThousands ?? 0);
  const classBThousands = Math.max(0, params.monthlyClassBOpsThousands ?? 0);

  const billableStorageGb = Math.max(0, storageGb - provider.freeStorageGb);
  const storageCost = billableStorageGb * provider.storagePerGbMonth;

  const dynamicFreeEgress = provider.freeEgressStorageMultiplier
    ? storageGb * provider.freeEgressStorageMultiplier
    : 0;
  const totalFreeEgress = Math.max(provider.freeEgressGb, dynamicFreeEgress);
  const billableEgressGb = Math.max(0, egressGb - totalFreeEgress);

  let remainingGb = billableEgressGb;
  let previousCap = 0;
  let egressCost = 0;

  for (const tier of provider.egressTiers) {
    if (remainingGb <= 0) break;
    if (tier.upToGb === null) {
      egressCost += remainingGb * tier.pricePerGb;
      remainingGb = 0;
    } else {
      const tierCapacity = Math.max(0, tier.upToGb - previousCap);
      const gbInTier = Math.min(remainingGb, tierCapacity);
      egressCost += gbInTier * tier.pricePerGb;
      remainingGb -= gbInTier;
      previousCap = tier.upToGb;
    }
  }

  const operationsCost =
    (classAThousands / 10) * provider.classAOpsPer10k +
    (classBThousands / 10) * provider.classBOpsPer10k;

  const totalMonthly = storageCost + egressCost + operationsCost;
  const effectivePerGbEgress = egressGb > 0 ? egressCost / egressGb : 0;

  return {
    storageCost,
    egressCost,
    operationsCost,
    totalMonthly,
    effectivePerGbEgress,
    billableEgressGb,
  };
}

export function formatCurrency(amount: number, precision?: number): string {
  if (precision !== undefined) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(amount);
  }

  if (amount === 0) return "$0.00";
  if (amount < 0.01) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 4,
      maximumFractionDigits: 5,
    }).format(amount);
  }
  if (amount < 1) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(0)}K`;
  }
  return num.toLocaleString("en-US");
}
