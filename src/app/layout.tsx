import type { Metadata, Viewport } from "next";

import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tasnim Ahmed",
  description:
    "Full-stack software engineer in NYC. I ship production software that real people use, and I beatbox, arrange, and mix a cappella.",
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
      </body>
    </html>
  );
}
