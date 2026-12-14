import {
  calculateCloudStorageCost,
  calculateLLMCost,
  formatCompactNumber,
  formatCurrency,
  pricingData,
  type CloudStorageProvider,
  type LLMModelPricing,
} from "@/lib/pricing";
import type { ProviderGroup } from "@/components/calculators/LLMCostCalculatorClient";

export interface ComparisonRowSpec {
  metric: string;
  sideA: string;
  sideB: string;
  advantage: "A" | "B" | "Tie";
}

export interface ComparisonFAQ {
  q: string;
  a: string;
}

export interface BaseComparisonSpec {
  slug: string;
  kind: "llm" | "cloud";
  shortLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  subtitle: string;
  sideAName: string;
  sideBName: string;
  verdictSummary: string;
  whenChooseA: string[];
  whenChooseB: string[];
  architecturalTakeaway: string;
  faqs: ComparisonFAQ[];
}

export interface LLMComparisonSpec extends BaseComparisonSpec {
  kind: "llm";
  groups: [ProviderGroup, ProviderGroup];
  flagshipAId: string;
  flagshipBId: string;
  budgetAId: string;
  budgetBId: string;
}

export interface CloudComparisonSpec extends BaseComparisonSpec {
  kind: "cloud";
  providerIds: [string, string];
  baselineId: string;
}

export type ComparisonSpec = LLMComparisonSpec | CloudComparisonSpec;

export const COMPARISONS: ComparisonSpec[] = [
  {
    slug: "openai-vs-anthropic-api-cost",
    kind: "llm",
    shortLabel: "OpenAI vs. Anthropic",
    groups: ["openai", "anthropic"],
    flagshipAId: "openai-gpt-4o",
    flagshipBId: "anthropic-claude-3-7-sonnet",
    budgetAId: "openai-gpt-4o-mini",
    budgetBId: "anthropic-claude-3-5-haiku",
    sideAName: "OpenAI (GPT-4o / GPT-4.1 / o3-mini)",
    sideBName: "Anthropic (Claude 3.7 Sonnet / 3.5 Haiku)",
    h1: "OpenAI vs. Anthropic Claude API Cost Comparison",
    metaTitle:
      "OpenAI vs Anthropic API Cost Calculator — GPT-4o vs Claude 3.7 Pricing",
    metaDescription:
      "Head-to-head OpenAI vs Anthropic API pricing comparison. Benchmark GPT-4o, GPT-4.1, and o3-mini against Claude 3.7 Sonnet and Claude 3.5 Haiku across prompt caching, output tokens, and Batch API discounts.",
    subtitle:
      "Compare uncached token rates, 50%–90% prompt cache discounts, and 128K–1M context windows across OpenAI and Anthropic production models.",
    verdictSummary:
      "OpenAI wins on raw uncached token pricing—GPT-4o ($2.50/$10.00) and GPT-4.1 ($2.00/$8.00) undercut Claude 3.7 Sonnet ($3.00/$15.00) by 17%–47%, and GPT-4o mini ($0.15/$0.60) is over 5× cheaper than Claude 3.5 Haiku ($0.80/$4.00). However, Anthropic's 90% prompt cache read discount ($0.30/1M on Sonnet vs. $1.25/1M on GPT-4o) flips the equation for agentic loops with heavy repeated system context.",
    whenChooseA: [
      "High-volume tier-1 classification and extraction where GPT-4o mini ($0.15/$0.60 per 1M) delivers >80% cost savings over Haiku.",
      "Output-heavy JSON generation or long code rewrites where GPT-4.1 ($8/1M out) and GPT-4o ($10/1M out) avoid Sonnet's $15/1M completion rate.",
      "Single-pass documents exceeding 200K tokens using GPT-4.1's 1M-token context window without multi-chunk map-reduce.",
    ],
    whenChooseB: [
      "Multi-step coding agents and tool-use loops with 60%+ prompt cache hit rates, leveraging Anthropic's 90% cache read discount ($0.30/1M).",
      "Complex repository refactoring and instruction-following where fewer retry turns offset Sonnet's higher per-token list price.",
      "RAG pipelines pinning a 50K–150K static knowledge base in cache across dozens of follow-up user questions.",
    ],
    architecturalTakeaway:
      "Many production teams run a hybrid router: GPT-4o mini handles intent classification and structured extraction, while Claude 3.7 Sonnet with explicit cache breakpoints powers multi-turn coding and synthesis.",
    faqs: [
      {
        q: "Is GPT-4o cheaper than Claude 3.7 Sonnet per 1,000 requests?",
        a: "Yes on uncached traffic. For a standard 2,000-input / 500-output request, 1,000 calls on GPT-4o cost $10.00 versus $13.50 on Claude 3.7 Sonnet (26% cheaper). If 80% of those 2,000 input tokens hit prompt cache, GPT-4o drops to $8.00/1K while Claude 3.7 Sonnet drops to $9.18/1K—narrowing the gap because Sonnet's output rate ($15/1M) still exceeds GPT-4o ($10/1M).",
      },
      {
        q: "How does OpenAI automatic caching differ from Anthropic prompt caching?",
        a: "OpenAI enables automatic prefix caching at zero write surcharge for prompts ≥1,024 tokens (50% off on GPT-4o, 75% off on GPT-4.1). Anthropic uses explicit cache control breakpoints with a 25% cache-write premium on the first call in exchange for a deeper 90% discount on subsequent cache reads within the TTL window.",
      },
      {
        q: "Do both OpenAI and Anthropic offer a 50% Batch API?",
        a: "Yes. Both OpenAI's Batch API and Anthropic's Message Batches API discount standard input and output token prices by 50% for asynchronous workloads completed within 24 hours.",
      },
      {
        q: "Why is GPT-4o mini so much cheaper than Claude 3.5 Haiku?",
        a: "OpenAI positioned GPT-4o mini ($0.15 in / $0.60 out per 1M) as an ultra-low-cost replacement for GPT-3.5 Turbo, whereas Anthropic priced Claude 3.5 Haiku ($0.80 in / $4.00 out per 1M) closer to mid-tier coding and reasoning benchmarks.",
      },
    ],
  },
  {
    slug: "gemini-vs-openai-api-cost",
    kind: "llm",
    shortLabel: "Gemini vs. OpenAI",
    groups: ["google", "openai"],
    flagshipAId: "google-gemini-2-5-pro",
    flagshipBId: "openai-gpt-4o",
    budgetAId: "google-gemini-2-0-flash-lite",
    budgetBId: "openai-gpt-4o-mini",
    sideAName: "Google Gemini (2.5 Pro / 2.5 Flash / 2.0 Flash-Lite)",
    sideBName: "OpenAI (GPT-4o / GPT-4.1 / GPT-4o mini)",
    h1: "Google Gemini vs. OpenAI API Cost Comparison",
    metaTitle:
      "Gemini vs OpenAI API Cost Calculator — Gemini 2.5 Pro & Flash vs GPT-4o",
    metaDescription:
      "Compare Google Gemini 2.5 Pro, 2.5 Flash, and 2.0 Flash-Lite token pricing against OpenAI GPT-4o, GPT-4.1, and GPT-4o mini with interactive monthly cost projections.",
    subtitle:
      "Benchmark 1M+ native multimodal context windows, context caching rates, and high-throughput flash tiers between Google Gemini and OpenAI.",
    verdictSummary:
      "Google Gemini undercuts OpenAI on prompt-heavy workloads: Gemini 2.5 Pro charges $1.25/1M input tokens (50% less than GPT-4o's $2.50/1M and 37.5% less than GPT-4.1's $2.00/1M) while matching GPT-4o's $10.00/1M output rate. At the high-volume tier, Gemini 2.5 Flash ties GPT-4o mini ($0.15/$0.60) with a 75% cheaper cache read rate, and Gemini 2.0 Flash-Lite ($0.075/$0.30) cuts high-scale extraction bills in half again.",
    whenChooseA: [
      "Input-heavy PDF, audio, video, or repository analysis up to 1,048,576 tokens where Gemini 2.5 Pro's $1.25/1M input rate halves GPT-4o input spend.",
      "Ultra-high-volume classification, translation, and data cleaning on Gemini 2.0 Flash-Lite at $0.075/1M input and $0.30/1M output.",
      "Cached multimodal context workflows using Gemini's 75% context caching discount ($0.0375/1M on 2.5 Flash).",
    ],
    whenChooseB: [
      "Strict JSON Schema structured outputs and mature function-calling ecosystems standardized on OpenAI SDK conventions.",
      "Output-heavy coding tasks on GPT-4.1 ($8.00/1M output vs. Gemini 2.5 Pro's $10.00/1M output) with zero-config automatic prefix caching.",
      "STEM reasoning tasks suited to o3-mini ($1.10/$4.40) where compact reasoning latency and predictable Batch API pipelines matter.",
    ],
    architecturalTakeaway:
      "For workloads with high input-to-output token ratios (10:1 or greater, such as RAG over long PDFs or video transcripts), Gemini 2.5 Pro and 2.5 Flash consistently deliver 30%–50% lower monthly TCO than GPT-4o.",
    faqs: [
      {
        q: "How do Gemini 2.5 Flash and GPT-4o mini compare on price?",
        a: "Uncached list rates are identical at $0.15 per 1M input tokens and $0.60 per 1M output tokens. With prompt caching active, Gemini 2.5 Flash drops cached input to $0.0375/1M (75% off) compared to GPT-4o mini's $0.075/1M (50% off), and Gemini offers a 1M-token context window versus 128K on GPT-4o mini.",
      },
      {
        q: "Does Gemini 2.5 Pro charge more for prompts above 200K tokens?",
        a: "Yes—our pricing table reflects Gemini 2.5 Pro's standard tier (≤200K tokens at $1.25 in / $10.00 out). Google's public rate card applies a 2× long-context tier for prompts exceeding 200K tokens, whereas OpenAI GPT-4.1 keeps flat $2.00/$8.00 pricing across its full 1M window.",
      },
      {
        q: "What is the cheapest production model between Google and OpenAI?",
        a: "Gemini 2.0 Flash-Lite is the lowest-cost model across both catalogs at $0.075 per 1M input tokens and $0.30 per 1M output tokens—exactly 50% cheaper than both Gemini 2.5 Flash and OpenAI GPT-4o mini.",
      },
      {
        q: "Do both Google Vertex/Gemini API and OpenAI support 50% batch discounts?",
        a: "Yes. Both Google's Batch prediction mode and OpenAI's Batch API provide a 50% discount on input and output tokens for non-interactive jobs.",
      },
    ],
  },
  {
    slug: "deepseek-vs-openai-api-cost",
    kind: "llm",
    shortLabel: "DeepSeek & Llama vs. OpenAI",
    groups: ["open", "openai"],
    flagshipAId: "deepseek-v3",
    flagshipBId: "openai-gpt-4o",
    budgetAId: "deepseek-r1",
    budgetBId: "openai-o3-mini",
    sideAName: "Open-Weight & DeepSeek (DeepSeek-V3 / R1 / Llama 3.3)",
    sideBName: "OpenAI (GPT-4o / GPT-4.1 / o3-mini)",
    h1: "DeepSeek & Hosted Llama vs. OpenAI API Cost Comparison",
    metaTitle:
      "DeepSeek vs OpenAI API Cost Calculator — DeepSeek-V3 & R1 vs GPT-4o & o3-mini",
    metaDescription:
      "Compare DeepSeek-V3, DeepSeek-R1, and hosted Meta Llama 3.3 70B token pricing against OpenAI GPT-4o and o3-mini. Calculate monthly savings with automatic KV disk caching.",
    subtitle:
      "Quantify the exact unit-economics gap between open-weight inference providers (DeepSeek, Groq, Together, Fireworks) and OpenAI proprietary APIs.",
    verdictSummary:
      "DeepSeek-V3 ($0.27 in / $1.10 out per 1M, dropping to $0.07/1M on automatic disk cache hits) is roughly 9× cheaper than OpenAI GPT-4o ($2.50 / $10.00). For chain-of-thought reasoning, DeepSeek-R1 ($0.55 / $2.19) costs exactly half as much per token as OpenAI o3-mini ($1.10 / $4.40). Meanwhile, hosted Llama 3.3 70B on Groq ($0.59 / $0.79) delivers ultra-low-latency LPU streaming at >90% lower output cost than GPT-4o.",
    whenChooseA: [
      "Cost-sensitive B2C apps, coding assistants, and bulk synthetic data generation where DeepSeek-V3 cuts GPT-4o token bills by ~89%.",
      "Math, code, and reasoning pipelines using DeepSeek-R1 ($0.55/$2.19) with transparent chain-of-thought traces at 50% of o3-mini's rate.",
      "Real-time voice or instant UI streaming on Groq/Fireworks Llama 3.3 70B where sub-second output speed and <$0.90/1M output pricing are critical.",
    ],
    whenChooseB: [
      "Enterprise compliance regimes requiring US/EU data residency, SOC 2 Type II BAAs, and zero-data-retention SLAs direct with OpenAI.",
      "Native multimodal inputs (vision, audio) and ultra-long 200K–1M context windows (DeepSeek's hosted API caps context at 64K tokens).",
      "Mission-critical uptime SLAs where regional throughput guarantees outweigh raw token unit price.",
    ],
    architecturalTakeaway:
      "Because DeepSeek, Together AI, Groq, and Fireworks all expose drop-in OpenAI-compatible `/v1/chat/completions` endpoints, engineering teams frequently run open-weight models for non-PII background jobs while keeping regulated enterprise traffic on OpenAI.",
    faqs: [
      {
        q: "How much cheaper is DeepSeek-V3 than GPT-4o for 100M monthly tokens?",
        a: "At an 80M input / 20M output monthly split (0% cache), GPT-4o costs $400.00/month ($200 in + $200 out), whereas DeepSeek-V3 costs $43.60/month ($21.60 in + $22.00 out)—an 89.1% reduction ($4,276.80 saved per year).",
      },
      {
        q: "How does DeepSeek-R1 compare to OpenAI o3-mini on reasoning cost?",
        a: "DeepSeek-R1 charges $0.55/1M uncached input ($0.14/1M cached) and $2.19/1M output tokens, roughly 50% cheaper across every meter than OpenAI o3-mini ($1.10/1M input, $0.55/1M cached, $4.40/1M output). Note that o3-mini supports a larger 200K context window versus 64K on DeepSeek-R1.",
      },
      {
        q: "Does DeepSeek require manual setup for prompt caching?",
        a: "No. DeepSeek's API uses automatic context caching on distributed disk storage—any repeated prefix ≥64 tokens automatically bills at $0.07/1M on DeepSeek-V3 and $0.14/1M on DeepSeek-R1 with no cache-write surcharge.",
      },
      {
        q: "What if I need US-hosted open-weight inference instead of DeepSeek's direct API?",
        a: "Providers like Together AI, Groq, and Fireworks AI host Llama 3.3 70B and Llama 3.1 8B in US/EU data centers at $0.20–$0.88 per 1M tokens, giving you open-weight economics under US enterprise privacy terms.",
      },
    ],
  },
  {
    slug: "anthropic-vs-gemini-api-cost",
    kind: "llm",
    shortLabel: "Anthropic vs. Gemini",
    groups: ["anthropic", "google"],
    flagshipAId: "anthropic-claude-3-7-sonnet",
    flagshipBId: "google-gemini-2-5-pro",
    budgetAId: "anthropic-claude-3-5-haiku",
    budgetBId: "google-gemini-2-5-flash",
    sideAName: "Anthropic (Claude 3.7 Sonnet / 3.5 Haiku / Opus 4)",
    sideBName: "Google Gemini (2.5 Pro / 2.5 Flash / 2.0 Flash-Lite)",
    h1: "Anthropic Claude vs. Google Gemini API Cost Comparison",
    metaTitle:
      "Anthropic Claude vs Google Gemini API Cost — Claude 3.7 vs Gemini 2.5 Pricing",
    metaDescription:
      "Compare Anthropic Claude 3.7 Sonnet and 3.5 Haiku against Google Gemini 2.5 Pro and 2.5 Flash. Evaluate 90% cache discounts, 1M context windows, and monthly API TCO.",
    subtitle:
      "Compare Anthropic's coding & agentic flagships with 90% cache-read discounts against Google Gemini's 1M-context multimodal price performance.",
    verdictSummary:
      "Google Gemini 2.5 Pro ($1.25 in / $10.00 out) is 58% cheaper on uncached input and 33% cheaper on output than Claude 3.7 Sonnet ($3.00 in / $15.00 out), while Gemini 2.5 Flash ($0.15/$0.60) is over 5× cheaper than Claude 3.5 Haiku ($0.80/$4.00). Remarkably, when prompt cache hits are high, Claude 3.7 Sonnet's cached input rate ($0.30/1M) actually slightly beats Gemini 2.5 Pro's cached input rate ($0.3125/1M)—making cached Sonnet highly competitive for agentic software engineering.",
    whenChooseA: [
      "Autonomous software engineering, IDE copilots, and complex multi-tool agents where Claude 3.7 Sonnet's code edit accuracy and $0.30/1M cache reads shine.",
      "Prompts under 200K tokens with >70% prefix reuse where Anthropic's 90% cache discount neutralizes its higher base input price.",
    ],
    whenChooseB: [
      "Massive 200K–1M token multimodal contexts (entire codebases, hour-long videos, or 1,000-page PDFs) impossible to fit in Claude's 200K limit.",
      "High-throughput production features where Gemini 2.5 Flash ($0.15/$0.60) saves ~83% compared to Claude 3.5 Haiku ($0.80/$4.00).",
      "Output-intensive generation where Gemini 2.5 Pro saves $5.00 per million generated tokens versus Sonnet.",
    ],
    architecturalTakeaway:
      "Teams building AI developer tools often pair Gemini 2.5 Flash for full-repository indexing and file selection (1M window) with Claude 3.7 Sonnet for the final cached patch generation step.",
    faqs: [
      {
        q: "Which is cheaper with prompt caching: Claude 3.7 Sonnet or Gemini 2.5 Pro?",
        a: "On cached input tokens alone, they are virtually tied: Claude 3.7 Sonnet charges $0.30/1M (90% off $3.00) while Gemini 2.5 Pro charges $0.3125/1M (75% off $1.25). However, Gemini 2.5 Pro remains cheaper overall on most requests because uncached input ($1.25 vs. $3.00) and output tokens ($10.00 vs. $15.00) are lower.",
      },
      {
        q: "How big is the cost difference between Claude 3.5 Haiku and Gemini 2.5 Flash?",
        a: "Gemini 2.5 Flash ($0.15 in / $0.60 out) is 81% cheaper on input and 85% cheaper on output than Claude 3.5 Haiku ($0.80 in / $4.00 out), while offering a 5× larger context window (1M vs. 200K tokens).",
      },
      {
        q: "When is Claude Opus 4 ($15 / $75 per 1M) justified financially?",
        a: "Claude Opus 4 is 5× the price of Sonnet and ~10× Gemini 2.5 Pro, so it is typically reserved for low-volume, high-value R&D tasks, difficult architectural debugging, or offline distillation where human engineer hours cost far more than API tokens.",
      },
      {
        q: "Do both Anthropic and Google Gemini support Batch APIs?",
        a: "Yes, both vendors offer 50% off standard token pricing for asynchronous batch jobs processed within 24 hours.",
      },
    ],
  },
  {
    slug: "aws-s3-vs-cloudflare-r2-egress",
    kind: "cloud",
    shortLabel: "AWS S3 vs. Cloudflare R2",
    providerIds: ["aws-s3-standard", "cloudflare-r2"],
    baselineId: "aws-s3-standard",
    sideAName: "Amazon S3 Standard (Direct Egress)",
    sideBName: "Cloudflare R2 Object Storage ($0 Egress)",
    h1: "AWS S3 vs. Cloudflare R2 Storage & Egress Cost Comparison",
    metaTitle:
      "AWS S3 vs Cloudflare R2 Cost Calculator — Storage & Zero-Egress Savings",
    metaDescription:
      "Compare Amazon S3 Standard vs Cloudflare R2 monthly and annual costs. Calculate exact bandwidth egress savings ($0.09/GB vs $0.00/GB), storage $/GB, and Class A/B request fees.",
    subtitle:
      "Benchmark AWS S3's $0.023/GB storage and $0.05–$0.09/GB tiered internet egress against Cloudflare R2's $0.015/GB storage and $0.00/GB zero-egress model.",
    verdictSummary:
      "Cloudflare R2 beats Amazon S3 Standard across every major public-delivery cost dimension: R2 storage is 34.8% cheaper ($0.015/GB-mo vs. $0.023/GB-mo), Class A/B request rates are 10% lower, and outbound internet egress is $0.00/GB at any scale versus S3's $0.09/GB (first 10 TB after 100 GB free). For a typical 5 TB stored / 15 TB monthly egress workload, switching from S3 to R2 cuts annual bills by over 94%.",
    whenChooseA: [
      "Internal data lakes where EC2, EKS, SageMaker, or EMR jobs in the same AWS region read S3 buckets over free VPC Gateway Endpoints ($0 intra-region transfer).",
      "Workloads deeply coupled to S3 Object Lambda, S3 Glacier Deep Archive lifecycle transitions, or fine-grained AWS Lake Formation IAM policies.",
    ],
    whenChooseB: [
      "Any internet-facing workload—SaaS file downloads, AI model weights, images, video segments, or public datasets—where egress exceeds 100 GB/month.",
      "Multi-cloud architectures wanting to avoid data gravity lock-in so compute in AWS, GCP, or GPU clouds can pull data with $0 egress penalty.",
      "Edge-cached assets paired with Cloudflare Workers and custom domains without paying separate CDN origin-fetch fees.",
    ],
    architecturalTakeaway:
      "You do not have to abandon AWS compute to capture R2 savings: keep transactional databases and private internal buckets on S3, and point your S3 SDK client at Cloudflare R2 exclusively for external customer-facing blobs.",
    faqs: [
      {
        q: "How much does 10 TB of monthly outbound egress cost on AWS S3 vs. Cloudflare R2?",
        a: "On AWS S3 Standard (after the 100 GB free monthly allowance), 10 TB (10,240 GB) of internet egress costs $912.60/month ($10,951.20/year) in bandwidth alone. On Cloudflare R2, 10 TB of outbound egress costs $0.00/month.",
      },
      {
        q: "Is Cloudflare R2 API-compatible with existing AWS S3 SDKs?",
        a: "Yes. Cloudflare R2 implements the S3 REST API specification—including presigned URLs, multipart uploads, and standard GET/PUT/LIST/DELETE verbs—so existing @aws-sdk/client-s3 or boto3 code works by changing the endpoint URL and credentials.",
      },
      {
        q: "What if I put AWS CloudFront in front of S3—does R2 still win?",
        a: "CloudFront gives you 1 TB/month free egress and eliminates S3-to-CloudFront origin fetch fees, charging $0.085/GB up to 10 TB. That saves ~10%–15% versus direct S3 egress, whereas Cloudflare R2 eliminates the $0.085/GB bandwidth fee completely.",
      },
      {
        q: "Are there any workloads where Cloudflare R2 costs more than S3?",
        a: "Only if you use S3 Glacier Instant/Flexible/Deep Archive ($0.00099–$0.004/GB-mo) for cold compliance backups that are almost never read, since R2 currently offers a single hot/infrequent tier rather than sub-$0.002/GB cold archival storage.",
      },
    ],
  },
  {
    slug: "aws-s3-vs-backblaze-b2-cost",
    kind: "cloud",
    shortLabel: "AWS S3 vs. Backblaze B2",
    providerIds: ["aws-s3-standard", "backblaze-b2"],
    baselineId: "aws-s3-standard",
    sideAName: "Amazon S3 Standard",
    sideBName: "Backblaze B2 Cloud Storage",
    h1: "AWS S3 vs. Backblaze B2 Storage & Egress Cost Comparison",
    metaTitle:
      "AWS S3 vs Backblaze B2 Cost Calculator — Storage & 3x Free Egress Savings",
    metaDescription:
      "Compare AWS S3 Standard ($0.023/GB) vs Backblaze B2 ($0.006/GB + free egress up to 3x stored data). Calculate monthly and annual cloud object storage savings.",
    subtitle:
      "Compare Amazon S3 Standard against Backblaze B2's $0.006/GB-month hot storage, free Class A uploads, and 3× monthly free egress allowance.",
    verdictSummary:
      "Backblaze B2 charges $0.006/GB-month for always-hot S3-compatible storage—nearly 4× cheaper than AWS S3 Standard ($0.023/GB-month)—and includes free monthly outbound egress up to 3× your average stored data ($0.01/GB thereafter, versus AWS's $0.05–$0.09/GB). For media libraries, backups, and AI training checkpoints, B2 routinely slashes AWS S3 bills by 80%–95%.",
    whenChooseA: [
      "Tightly integrated AWS serverless event pipelines triggering Step Functions, SQS, Athena, and Glue directly inside `us-east-1`.",
      "Ultra-high QPS internal compute jobs co-located in the same AWS Availability Zone.",
    ],
    whenChooseB: [
      "Large multi-terabyte storage footprints (10 TB–500 TB+) where $0.006/GB-month storage saves $17,400/year per 100 TB stored over S3.",
      "Workloads whose monthly downloads stay under 3× total stored capacity (or pair B2 with Fastly/Cloudflare CDN for 100% free Bandwidth Alliance egress).",
      "Write-heavy ingestion pipelines benefiting from Backblaze B2's $0.00 Class A upload request pricing.",
    ],
    architecturalTakeaway:
      "Backblaze B2 offers hot-storage responsiveness at cold-archive pricing ($6/TB-month) with an S3-compatible API, making it an ideal primary store for large media assets and off-cloud disaster recovery.",
    faqs: [
      {
        q: "How does Backblaze B2's 3× free egress allowance work?",
        a: "If you store an average of 10 TB in Backblaze B2 during a billing month, you can download up to 30 TB to the public internet at $0.00/GB. Any excess outbound bandwidth beyond 30 TB is billed at a flat $0.01/GB—still 89% cheaper than AWS S3's $0.09/GB first-10-TB tier.",
      },
      {
        q: "Can I get unlimited $0 egress with Backblaze B2?",
        a: "Yes. Through the Bandwidth Alliance, traffic transferred from Backblaze B2 to Cloudflare CDN, Fastly, or Bunny.net edge networks incurs $0.00/GB egress from Backblaze regardless of the 3× multiplier.",
      },
      {
        q: "How much cheaper is storing 50 TB on Backblaze B2 vs. AWS S3?",
        a: "With zero egress, storing 50 TB (51,200 GB) on AWS S3 Standard costs $1,177.60/month ($14,131/year), whereas Backblaze B2 costs $307.14/month ($3,686/year)—saving $10,445/year on raw capacity alone.",
      },
      {
        q: "Does Backblaze B2 charge for Class A write/upload requests?",
        a: "Upload API calls (b2_upload_file / S3 PutObject) are completely free ($0.00) on Backblaze B2, compared to $0.05 per 10,000 PUT requests on AWS S3.",
      },
    ],
  },
  {
    slug: "cloudflare-r2-vs-backblaze-b2-cost",
    kind: "cloud",
    shortLabel: "Cloudflare R2 vs. Backblaze B2",
    providerIds: ["cloudflare-r2", "backblaze-b2"],
    baselineId: "backblaze-b2",
    sideAName: "Cloudflare R2 ($0.015/GB, $0 Egress)",
    sideBName: "Backblaze B2 ($0.006/GB, 3× Free Egress)",
    h1: "Cloudflare R2 vs. Backblaze B2 Storage & Egress Cost Comparison",
    metaTitle:
      "Cloudflare R2 vs Backblaze B2 Cost Calculator — Zero-Egress Storage TCO",
    metaDescription:
      "Head-to-head Cloudflare R2 vs Backblaze B2 cost calculator. Find the exact storage-to-egress crossover point between R2 ($0.015/GB, $0 egress) and B2 ($0.006/GB, 3x free egress).",
    subtitle:
      "Pinpoint the exact egress-to-storage crossover ratio between the two leading zero/low-egress S3-compatible object storage providers.",
    verdictSummary:
      "The math comes down to your monthly egress-to-storage ratio: Backblaze B2's storage ($0.006/GB-mo) is 60% cheaper than Cloudflare R2 ($0.015/GB-mo) and includes free direct egress up to 3× stored volume ($0.01/GB above 3×). Consequently, Backblaze B2 is cheaper whenever monthly direct egress is under ~3.9× your stored data, while Cloudflare R2 wins automatically on viral or CDN-like workloads where egress exceeds ~4× stored data without managing a separate CDN proxy.",
    whenChooseA: [
      "High-egress ratios (>4× stored data downloaded monthly)—such as popular software binaries, AI weights, or viral consumer apps—where unlimited $0 egress wins.",
      "Teams building directly on Cloudflare Workers, Pages, Images, and Queues who want zero-hop Workers bindings to R2 buckets.",
    ],
    whenChooseB: [
      "Storage-heavy workloads (backups, NVR/video archives, raw ML datasets) where monthly egress stays below 3.9× stored capacity, saving 60% on $/GB-month.",
      "Write-intensive pipelines ingesting millions of new objects per day (B2 charges $0.00 for PUT uploads vs. R2's $4.50 per million Class A ops).",
    ],
    architecturalTakeaway:
      "The exact mathematical crossover is 3.9× stored volume: at `0.006 + 0.01 × (ratio − 3) = 0.015`, `ratio = 3.9`. Below 3.9× monthly egress, Backblaze B2 wins; above 3.9× direct egress, Cloudflare R2 wins.",
    faqs: [
      {
        q: "What is the exact price crossover point between Cloudflare R2 and Backblaze B2?",
        a: "Ignoring API request fees, R2 costs $0.015/GB stored with $0 egress. B2 costs $0.006/GB stored with 3× free egress and $0.01/GB excess egress. Solving 0.006 + 0.01 × (E − 3) = 0.015 gives E = 3.9: if monthly direct egress is less than 3.9× your stored terabytes, Backblaze B2 is cheaper; above 3.9×, Cloudflare R2 is cheaper.",
      },
      {
        q: "What if I put Cloudflare CDN in front of Backblaze B2?",
        a: "Because Backblaze and Cloudflare are Bandwidth Alliance partners, egress from B2 through Cloudflare's proxy is $0.00/GB. That gives you B2's $0.006/GB storage plus $0 egress for cacheable public assets—though Cloudflare's CDN ToS requires serving primarily web traffic unless using an Enterprise plan or R2.",
      },
      {
        q: "How do Class A and Class B API request costs compare?",
        a: "Backblaze B2 charges $0.00 for uploads (Class A PUT) and $0.004 per 10,000 Class B downloads. Cloudflare R2 charges $0.045 per 10,000 Class A writes and $0.0036 per 10,000 Class B reads (after 1M Class A and 10M Class B free monthly requests).",
      },
      {
        q: "Are both Cloudflare R2 and Backblaze B2 S3-compatible?",
        a: "Yes. Both expose S3-compatible APIs supporting AWS SDK v3, rclone, Terraform, and presigned URLs.",
      },
    ],
  },
  {
    slug: "google-cloud-storage-vs-cloudflare-r2-egress",
    kind: "cloud",
    shortLabel: "Google Cloud Storage vs. R2",
    providerIds: ["gcp-cloud-storage", "cloudflare-r2"],
    baselineId: "gcp-cloud-storage",
    sideAName: "Google Cloud Storage (Standard)",
    sideBName: "Cloudflare R2 Object Storage ($0 Egress)",
    h1: "Google Cloud Storage vs. Cloudflare R2 Egress Cost Comparison",
    metaTitle:
      "Google Cloud Storage vs Cloudflare R2 Cost Calculator — GCS Egress Savings",
    metaDescription:
      "Compare Google Cloud Storage (GCS) Standard vs Cloudflare R2 monthly and annual costs. Benchmark GCS $0.08–$0.12/GB egress brackets against R2 $0.00/GB zero egress.",
    subtitle:
      "Compare Google Cloud Storage regional rates ($0.020/GB storage, $0.08–$0.12/GB internet egress) against Cloudflare R2 ($0.015/GB storage, $0 egress).",
    verdictSummary:
      "Google Cloud Storage charges some of the highest public internet egress rates among major clouds—starting at $0.12/GB for the first 1 TB and $0.11/GB from 1–10 TB. Moving external delivery from GCS Standard to Cloudflare R2 cuts storage rates by 25% ($0.015 vs. $0.020/GB) while eliminating 100% of outbound bandwidth charges, routinely saving 90%–96% on public-facing buckets.",
    whenChooseA: [
      "BigQuery external tables, Vertex AI training pipelines, and GKE workloads running in the same GCP region (`us-east1` / `us-central1`) with free intra-region reads.",
      "Analytics pipelines requiring GCS dual-region turbo replication and IAM Workload Identity Federation within Google Cloud.",
    ],
    whenChooseB: [
      "Serving mobile/web static assets, Firebase-adjacent user media, or downloadable datasets to end users outside Google's network.",
      "Cross-cloud AI pipelines feeding data from object storage to external GPU providers (Lambda, RunPod, Modal, CoreWeave) without paying $0.08–$0.12/GB GCP egress.",
    ],
    architecturalTakeaway:
      "If your backend runs on Cloud Run or GKE, writing user-downloaded artifacts directly to Cloudflare R2 instead of a public GCS bucket prevents surprise $0.11–$0.12/GB bandwidth spikes.",
    faqs: [
      {
        q: "How much does 5 TB of monthly egress cost on Google Cloud Storage vs. Cloudflare R2?",
        a: "On GCS Standard (after 100 GB free), the remaining 5,020 GB spans the $0.12/GB (0–1 TB) and $0.11/GB (1–10 TB) tiers, costing ~$562.44/month ($6,749/year) in bandwidth alone. On Cloudflare R2, 5 TB of egress costs $0.00.",
      },
      {
        q: "Does Firebase Storage use Google Cloud Storage egress pricing?",
        a: "Yes. Firebase Cloud Storage is backed by Google Cloud Storage buckets; once you exceed the Firebase Blaze free daily/monthly allowance, outbound downloads bill at standard GCS $0.12/GB network rates.",
      },
      {
        q: "Can Cloud Run or GKE talk to Cloudflare R2 easily?",
        a: "Yes. Any Node.js, Python, or Go service on Cloud Run can authenticate to Cloudflare R2 using standard S3 client libraries and generate presigned R2 URLs so client browsers upload and download directly to/from R2's edge.",
      },
      {
        q: "How do GCS and Cloudflare R2 request fees compare?",
        a: "GCS Standard bills Class A operations at $0.05 per 10K and Class B operations at $0.004 per 10K. Cloudflare R2 is 10% cheaper on both at $0.045 per 10K Class A and $0.0036 per 10K Class B.",
      },
    ],
  },
];

export function getComparisonBySlug(slug: string): ComparisonSpec | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

function getLLMModel(id: string): LLMModelPricing {
  return (
    pricingData.llmModels.find((m) => m.id === id) ?? pricingData.llmModels[0]
  );
}

function getCloudProvider(id: string): CloudStorageProvider {
  return (
    pricingData.cloudStorageProviders.find((p) => p.id === id) ??
    pricingData.cloudStorageProviders[0]
  );
}

/**
 * Generates live, data-backed head-to-head comparison rows directly from /src/data/pricing.json
 * so numbers never drift when pricing.json is updated.
 */
export function buildHeadToHeadRows(spec: ComparisonSpec): ComparisonRowSpec[] {
  if (spec.kind === "llm") {
    const flagA = getLLMModel(spec.flagshipAId);
    const flagB = getLLMModel(spec.flagshipBId);
    const budA = getLLMModel(spec.budgetAId);
    const budB = getLLMModel(spec.budgetBId);

    const sampleWorkload = {
      inputTokensPerRequest: 2000,
      outputTokensPerRequest: 500,
      requestsPerDay: 50000 / 30,
      daysPerMonth: 30,
      cacheHitRatioPercent: 0,
      useBatchApi: false,
    };
    const sampleCachedWorkload = {
      ...sampleWorkload,
      cacheHitRatioPercent: 70,
    };

    const flagACost = calculateLLMCost(flagA, sampleWorkload);
    const flagBCost = calculateLLMCost(flagB, sampleWorkload);
    const flagACached = calculateLLMCost(flagA, sampleCachedWorkload);
    const flagBCached = calculateLLMCost(flagB, sampleCachedWorkload);
    const budACost = calculateLLMCost(budA, sampleWorkload);
    const budBCost = calculateLLMCost(budB, sampleWorkload);

    return [
      {
        metric: "Flagship Model Compared",
        sideA: `${flagA.name} (${flagA.provider})`,
        sideB: `${flagB.name} (${flagB.provider})`,
        advantage: "Tie",
      },
      {
        metric: "Flagship Input Price (per 1M tokens)",
        sideA: `$${flagA.inputPer1M.toFixed(2)}`,
        sideB: `$${flagB.inputPer1M.toFixed(2)}`,
        advantage:
          flagA.inputPer1M < flagB.inputPer1M
            ? "A"
            : flagB.inputPer1M < flagA.inputPer1M
              ? "B"
              : "Tie",
      },
      {
        metric: "Flagship Cached Input (per 1M tokens)",
        sideA: `$${flagA.cachedInputPer1M}`,
        sideB: `$${flagB.cachedInputPer1M}`,
        advantage:
          flagA.cachedInputPer1M < flagB.cachedInputPer1M
            ? "A"
            : flagB.cachedInputPer1M < flagA.cachedInputPer1M
              ? "B"
              : "Tie",
      },
      {
        metric: "Flagship Output Price (per 1M tokens)",
        sideA: `$${flagA.outputPer1M.toFixed(2)}`,
        sideB: `$${flagB.outputPer1M.toFixed(2)}`,
        advantage:
          flagA.outputPer1M < flagB.outputPer1M
            ? "A"
            : flagB.outputPer1M < flagA.outputPer1M
              ? "B"
              : "Tie",
      },
      {
        metric: "Max Context Window",
        sideA: `${formatCompactNumber(flagA.contextWindow)} tokens`,
        sideB: `${formatCompactNumber(flagB.contextWindow)} tokens`,
        advantage:
          flagA.contextWindow > flagB.contextWindow
            ? "A"
            : flagB.contextWindow > flagA.contextWindow
              ? "B"
              : "Tie",
      },
      {
        metric: "50K Reqs/mo Bill (2K in / 500 out, 0% cache)",
        sideA: `${formatCurrency(flagACost.totalMonthly)}/mo`,
        sideB: `${formatCurrency(flagBCost.totalMonthly)}/mo`,
        advantage:
          flagACost.totalMonthly < flagBCost.totalMonthly
            ? "A"
            : flagBCost.totalMonthly < flagACost.totalMonthly
              ? "B"
              : "Tie",
      },
      {
        metric: "50K Reqs/mo Bill (with 70% Prompt Cache Hit)",
        sideA: `${formatCurrency(flagACached.totalMonthly)}/mo`,
        sideB: `${formatCurrency(flagBCached.totalMonthly)}/mo`,
        advantage:
          flagACached.totalMonthly < flagBCached.totalMonthly
            ? "A"
            : flagBCached.totalMonthly < flagACached.totalMonthly
              ? "B"
              : "Tie",
      },
      {
        metric: "High-Efficiency / Fast Tier (50K Reqs/mo)",
        sideA: `${budA.name}: ${formatCurrency(budACost.totalMonthly)}/mo`,
        sideB: `${budB.name}: ${formatCurrency(budBCost.totalMonthly)}/mo`,
        advantage:
          budACost.totalMonthly < budBCost.totalMonthly
            ? "A"
            : budBCost.totalMonthly < budACost.totalMonthly
              ? "B"
              : "Tie",
      },
    ];
  }

  // Cloud storage & egress comparison rows
  const provA = getCloudProvider(spec.providerIds[0]);
  const provB = getCloudProvider(spec.providerIds[1]);

  const sampleParams = {
    storageGb: 5 * 1024, // 5 TB
    monthlyEgressGb: 15 * 1024, // 15 TB
    monthlyClassAOpsThousands: 500,
    monthlyClassBOpsThousands: 10000,
  };

  const costA = calculateCloudStorageCost(provA, sampleParams);
  const costB = calculateCloudStorageCost(provB, sampleParams);

  const firstEgressRateA = provA.egressTiers[0]?.pricePerGb ?? 0;
  const firstEgressRateB = provB.egressTiers[0]?.pricePerGb ?? 0;

  return [
    {
      metric: "Storage Price ($ / GB-month)",
      sideA: `$${provA.storagePerGbMonth.toFixed(3)}/GB`,
      sideB: `$${provB.storagePerGbMonth.toFixed(3)}/GB`,
      advantage:
        provA.storagePerGbMonth < provB.storagePerGbMonth
          ? "A"
          : provB.storagePerGbMonth < provA.storagePerGbMonth
            ? "B"
            : "Tie",
    },
    {
      metric: "Published Internet Egress Rate (First Tier)",
      sideA:
        firstEgressRateA === 0
          ? "$0.00/GB (Zero Egress)"
          : `$${firstEgressRateA.toFixed(3)}/GB (${provA.egressTiers[0]?.label})`,
      sideB:
        firstEgressRateB === 0
          ? "$0.00/GB (Zero Egress)"
          : `$${firstEgressRateB.toFixed(3)}/GB (${provB.egressTiers[0]?.label})`,
      advantage:
        costA.egressCost < costB.egressCost
          ? "A"
          : costB.egressCost < costA.egressCost
            ? "B"
            : "Tie",
    },
    {
      metric: "Free Monthly Egress Allowance",
      sideA: provA.freeEgressStorageMultiplier
        ? `${provA.freeEgressStorageMultiplier}× Stored Data`
        : firstEgressRateA === 0
          ? "Unlimited ($0/GB)"
          : `${provA.freeEgressGb} GB/mo`,
      sideB: provB.freeEgressStorageMultiplier
        ? `${provB.freeEgressStorageMultiplier}× Stored Data`
        : firstEgressRateB === 0
          ? "Unlimited ($0/GB)"
          : `${provB.freeEgressGb} GB/mo`,
      advantage:
        firstEgressRateA === 0
          ? "A"
          : firstEgressRateB === 0
            ? "B"
            : provA.freeEgressStorageMultiplier
              ? "A"
              : provB.freeEgressStorageMultiplier
                ? "B"
                : "Tie",
    },
    {
      metric: "Class A Writes / Class B Reads (per 10K ops)",
      sideA: `$${provA.classAOpsPer10k} / $${provA.classBOpsPer10k}`,
      sideB: `$${provB.classAOpsPer10k} / $${provB.classBOpsPer10k}`,
      advantage:
        costA.operationsCost < costB.operationsCost
          ? "A"
          : costB.operationsCost < costA.operationsCost
            ? "B"
            : "Tie",
    },
    {
      metric: "5 TB Stored + 15 TB/mo Egress — Monthly Bill",
      sideA: `${formatCurrency(costA.totalMonthly)}/mo`,
      sideB: `${formatCurrency(costB.totalMonthly)}/mo`,
      advantage:
        costA.totalMonthly < costB.totalMonthly
          ? "A"
          : costB.totalMonthly < costA.totalMonthly
            ? "B"
            : "Tie",
    },
    {
      metric: "5 TB Stored + 15 TB/mo Egress — Annual TCO",
      sideA: `${formatCurrency(costA.totalMonthly * 12)}/yr`,
      sideB: `${formatCurrency(costB.totalMonthly * 12)}/yr`,
      advantage:
        costA.totalMonthly < costB.totalMonthly
          ? "A"
          : costB.totalMonthly < costA.totalMonthly
            ? "B"
            : "Tie",
    },
  ];
}
