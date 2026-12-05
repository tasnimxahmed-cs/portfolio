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
      <body>{children}</body>
    </html>
  );
}
