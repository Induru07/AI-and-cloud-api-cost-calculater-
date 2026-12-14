# CloudCostSol — AI & Cloud API Cost Calculator Hub

Production domain: **https://cloudcostsol.tech**

A fast, SEO-friendly Next.js (App Router) + TypeScript + Tailwind CSS web application for benchmarking LLM API token bills, RAG vector embedding pipelines, and Cloud Object Storage egress tiers.

## Features

- **Centralized Brand & Domain Config**: Update [`src/lib/site-config.ts`](./src/lib/site-config.ts) (`CloudCostSol`, `https://cloudcostsol.tech`, `contact@cloudcostsol.tech`) in one place.
- **Centralized Pricing Dataset**: Update [`src/data/pricing.json`](./src/data/pricing.json) (`lastUpdated`, `llmModels`, `embeddingModels`, `cloudStorageProviders`, `vectorDbTiers`) or run `npm run sync:pricing`.
- **Zero-CLS AdSense-Safe `<AdSlot />`**: Renders reserved `min-height` containers in development and switches to live Google AdSense `<ins class="adsbygoogle">` units when `NEXT_PUBLIC_ADSENSE_ID` is defined.
- **Calculators & Programmatic SEO**:
  - `/` — Hub hero, "Pricing Last Verified" badge, calculator cards, quick 30-day LLM comparison, and head-to-head benchmark links.
  - `/llm-api-cost-calculator` — OpenAI, Anthropic, Google Gemini, DeepSeek, and hosted Meta Llama with prompt cache hit %, Batch API discounts, sample prompt token estimator, URL sharing, and CSV export.
  - `/rag-cost-calculator` — One-time corpus indexing + monthly vector DB storage + Top-K LLM query synthesis and Year-1 TCO chart.
  - `/cloud-egress-calculator` — AWS S3, CloudFront, Google Cloud Storage, Azure Blob, Cloudflare R2, and Backblaze B2 monthly & annual comparison.
  - `/compare/[slug]` — Statically generated head-to-head comparison pages.

## Development & Build

```bash
npm install
npm run dev
npm run build
```

## Environment Variables (Vercel / Cloudflare Pages)

```env
NEXT_PUBLIC_SITE_URL=https://cloudcostsol.tech
NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX
```
