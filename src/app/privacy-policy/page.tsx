import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Shield } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function generateMetadata(): Metadata {
  const title = "Privacy Policy — Cookies, AdSense & Data Handling";
  const description = `${siteConfig.name} Privacy Policy covering client-side calculator data privacy, Google AdSense DART cookies, Google Analytics disclosures, and personalized advertising opt-out controls.`;
  const canonicalUrl = `${siteConfig.url}/privacy-policy`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
    },
  };
}

export default function PrivacyPolicyPage() {
  const effectiveDate = "2026-12-14";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link
          href="/"
          className="hover:text-slate-900 dark:hover:text-slate-200"
        >
          {siteConfig.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-slate-900 dark:text-slate-200"
        >
          Privacy Policy
        </span>
      </nav>

      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          Legal &amp; Privacy
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Privacy Policy
        </h1>
        <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
          Last Updated &amp; Effective:{" "}
          <time dateTime={effectiveDate} className="tabular-nums">
            {effectiveDate}
          </time>
        </p>
      </header>

      <article className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            1. Overview
          </h2>
          <p>
            {siteConfig.name} (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;)
            respects your privacy. We built {siteConfig.name} as a zero-signup
            developer utility—you do not need to create an account or submit
            personal information to use any cost calculator on{" "}
            <code className="font-mono text-xs">{siteConfig.domain}</code>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            2. Calculator Inputs &amp; Local Browser Storage
          </h2>
          <p>
            All workload inputs—including token counts, request volumes, storage
            quantities, and text pasted into the &quot;Estimate from sample
            prompt&quot; box—are processed <strong>100% locally</strong> inside
            your web browser via client-side JavaScript. We do not transmit,
            log, or store your pasted prompts or calculator scenarios on our
            servers.
          </p>
          <p>
            When you change calculator sliders, parameters are reflected in your
            browser&apos;s URL query string (for example,{" "}
            <code className="font-mono text-xs">?in=2000&amp;out=500</code>)
            solely so you can bookmark or share links voluntarily. We also store
            a single non-identifying preference key (
            <code className="font-mono text-xs">ctc-theme</code>) in{" "}
            <code className="font-mono text-xs">localStorage</code> to remember
            your light or dark theme selection.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            3. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p>
            We may display advertisements served by{" "}
            <strong>Google AdSense</strong> and certified third-party advertising
            partners to keep {siteConfig.name} free for developers:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Third-party vendors, including Google, use cookies (such as the
              Google DoubleClick / advertising cookie) and web beacons to serve
              ads based on a user&apos;s prior visits to this website or other
              websites on the internet.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its
              partners to serve personalized or non-personalized ads to users
              based on their visit to {siteConfig.name} and/or other sites on
              the internet.
            </li>
            <li>
              <strong>How to Opt Out of Personalized Advertising:</strong> Users
              may opt out of personalized advertising at any time by visiting{" "}
              <a
                href="https://myadcenter.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
              >
                Google Ads Settings (My Ad Center)
              </a>
              . Alternatively, you can opt out of third-party vendors&apos; uses
              of cookies for personalized advertising by visiting{" "}
              <a
                href="https://optout.aboutads.info/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
              >
                www.aboutads.info/choices
              </a>{" "}
              or{" "}
              <a
                href="https://www.youronlinechoices.eu/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
              >
                Your Online Choices (EU/EEA)
              </a>
              .
            </li>
            <li>
              To learn more about how Google processes data when you use partner
              sites, visit{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
              >
                How Google uses information from sites or apps that use our
                services
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            4. Web Analytics &amp; Standard Server Logs
          </h2>
          <p>
            Like most web services, our hosting provider and optional analytics
            tools (such as Google Analytics) may collect standard, aggregated
            technical telemetry including anonymized IP addresses, browser user
            agent, referring URLs, device viewport category, and page load
            performance metrics (Core Web Vitals). You can prevent Google
            Analytics data collection across all websites by installing the{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
            >
              Google Analytics Opt-out Browser Add-on
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            5. Voluntary Contact Communications
          </h2>
          <p>
            If you email us or submit a pricing correction via our{" "}
            <Link
              href="/contact"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Contact
            </Link>{" "}
            page, we use your email address and message contents solely to
            verify the reported pricing update and reply to your inquiry. We
            never sell or rent contact emails to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            6. GDPR, UK GDPR &amp; CCPA/CPRA Rights
          </h2>
          <p>
            Depending on your jurisdiction (including the European Economic Area,
            United Kingdom, and California), you have the right to request
            access to, deletion of, or restriction of personal data, as well as
            the right to withdraw cookie consent via your browser settings or
            any consent banner displayed in your region.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            7. Contact Us Regarding Privacy
          </h2>
          <p>
            For any privacy-related questions or requests, please reach out via
            our{" "}
            <Link
              href="/contact"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Contact page
            </Link>{" "}
            or email{" "}
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="font-mono text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
