import { arrangementsPage } from "#content";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = arrangementsPage.title;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({
    label: [{ text: arrangementsPage.label, channel: "ch2" }],
    title: arrangementsPage.title,
    subtitle: "Coming Soon",
    lead: "ch2",
  });
}
