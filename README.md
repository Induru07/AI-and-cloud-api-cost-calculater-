# CloudTokenCalc — AI & Cloud API Cost Calculator Hub

A fast, SEO-friendly Next.js (App Router) + TypeScript + Tailwind CSS web application for benchmarking LLM API token bills, RAG vector embedding pipelines, and Cloud Object Storage egress tiers.

## Features

- **Developer-Docs Aesthetic**: Crisp light theme by default with an instant, FOUC-free dark mode toggle (`<meta name="color-scheme">` + Tailwind `.dark`), subtle slate borders, and monospace `tabular-nums` financial outputs.
- **Centralized Pricing Dataset**: Update [`src/data/pricing.json`](./src/data/pricing.json) (`lastUpdated`, `llmModels`, `embeddingModels`, `cloudStorageProviders`) in one place to refresh every badge, table, and calculator across the site.
- **Zero-CLS AdSense-Safe `<AdSlot />`**: Renders reserved `min-height` containers (`horizontal`, `rectangle`, `vertical`) in development and automatically switches to live Google AdSense `<ins class="adsbygoogle">` units when `NEXT_PUBLIC_ADSENSE_ID` is set.
- **Calculators Included**:
  - `/` — Hub hero, "Pricing Last Verified" badge, calculator cards, and interactive 30-day LLM Quick Comparison widget.
  - `/llm-api-cost-calculator` — OpenAI, Anthropic, Google Gemini, DeepSeek, and Meta Llama hosted providers with prompt cache hit %, Batch API discounts, and token/word/character unit toggles.
  - `/rag-cost-calculator` — One-time corpus indexing + recurring monthly query synthesis across OpenAI, Google, Cohere, and Voyage embeddings with chunk overlap and HNSW RAM estimation.
  - `/cloud-egress-calculator` — AWS S3, CloudFront, Google Cloud Storage, Azure Blob, Cloudflare R2, and Backblaze B2 tiered bandwidth and Class A/B operations comparison.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Enabling Live Google AdSense

Copy `.env.example` to `.env.local` and set your publisher ID:

```env
NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```
