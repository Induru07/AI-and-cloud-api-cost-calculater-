import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Free AI, LLM Token & Cloud Egress Cost Calculator Hub`,
    template: `%s | ${siteConfig.name}`,
  },
  description:
    "Compare OpenAI, Anthropic Claude, Google Gemini, DeepSeek, and Llama API token pricing alongside RAG embedding budgets and AWS S3, Cloudflare R2, and Backblaze B2 egress costs.",
  keywords: [
    "LLM API cost calculator",
    "AI token pricing comparison",
    "OpenAI vs Anthropic pricing",
    "Gemini 2.5 API cost",
    "DeepSeek API calculator",
    "RAG embedding cost calculator",
    "AWS S3 vs Cloudflare R2 egress calculator",
    "Cloud FinOps calculator",
  ],
  openGraph: {
    title: `${siteConfig.name} — Free AI & Cloud API Cost Calculator Hub`,
    description:
      "Instant per-request and monthly cost projections for LLM APIs, RAG pipelines, and Cloud Storage Egress.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — AI & Cloud API Cost Calculator Hub`,
    description:
      "Compare LLM token pricing, prompt caching discounts, RAG vector budgets, and cloud bandwidth egress.",
  },
  alternates: {
    canonical: "/",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('ctc-theme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      if (meta) meta.setAttribute('content', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      if (meta) meta.setAttribute('content', 'light');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID?.trim();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans selection:bg-blue-600 selection:text-white">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <GoogleAnalytics />

        {adsenseId ? (
          <Script
            id="adsense-loader"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </body>
    </html>
  );
}
