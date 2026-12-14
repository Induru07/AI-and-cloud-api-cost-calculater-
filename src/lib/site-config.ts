const DEFAULT_SITE_URL = "https://cloudcostsol.tech";

function normalizeSiteUrl(rawUrl?: string): string {
  if (!rawUrl) return DEFAULT_SITE_URL;
  let cleaned = rawUrl.trim();

  // Handle accidentally pasted Markdown links like "[https://...](https://...)"
  const markdownMatch = cleaned.match(/\((https?:\/\/[^)]+)\)/);
  if (markdownMatch?.[1]) {
    cleaned = markdownMatch[1].trim();
  }

  // Ensure scheme exists if only a bare domain was entered
  if (cleaned && !/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }

  try {
    const parsed = new URL(cleaned);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const siteConfig = {
  name: "CloudCostSol",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  domain: "cloudcostsol.tech",
  contactEmail: "contact@cloudcostsol.tech",
} as const;
