import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";

import { site } from "#content";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";

import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: SITE_TITLE, template: `%s · ${site.name}` },
  description: SITE_DESCRIPTION,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05080A" },
    { media: "(prefers-color-scheme: light)", color: "#F6F8F7" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <a
          href="#main"
          className="sr-only rounded-full bg-ch1 px-5 py-3 font-semibold text-on-ch1 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to Content
        </a>
        {children}
        {/* Only on Vercel, where /_vercel/insights exists. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
