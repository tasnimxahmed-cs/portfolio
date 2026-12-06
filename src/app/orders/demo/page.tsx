import type { Metadata } from "next";

import { site } from "#content";
import { OrderView } from "@/components/order-view";
import { findArrangement } from "@/lib/arrangements";

// Design preview of the order page. Linked from nowhere, kept out of search
// (noindex here, Disallow /orders/ in robots.ts) and out of the sitemap.
export const metadata: Metadata = {
  title: "Order Demo",
  robots: { index: false, follow: false },
};

const song = findArrangement("erase-me")!;

export default function OrderDemoPage() {
  return (
    <OrderView
      demo
      order={{
        title: song.title,
        artist: song.artist,
        arranger: site.name,
        files: [
          { name: "Full Score", format: "PDF" },
          { name: "Full Demo", format: "MP3" },
          { name: "Learning Tracks · Part Up Front", format: "ZIP" },
          { name: "Learning Tracks · Each Part Alone", format: "ZIP" },
          { name: "Notation File", format: "MusicXML" },
        ],
        orderNumber: "TODO: order number",
        date: "TODO: order date",
        maskedEmail: "t•••@example.com",
        // No prices while arrangements are "Coming Soon".
        total: "TODO: total",
        license: "TODO: license summary from Tas",
        licensee: "TODO: group name",
      }}
    />
  );
}
