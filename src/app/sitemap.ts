import type { MetadataRoute } from "next";
import { pricingData } from "@/lib/pricing";
import { COMPARISONS } from "@/lib/comparisons";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://cloudtokencalc.com";
  const lastModified = new Date(pricingData.lastUpdated);

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/llm-api-cost-calculator`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/rag-cost-calculator`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/cloud-egress-calculator`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const comparisonRoutes: MetadataRoute.Sitemap = COMPARISONS.map((comp) => ({
    url: `${baseUrl}/compare/${comp.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...coreRoutes, ...comparisonRoutes];
}
