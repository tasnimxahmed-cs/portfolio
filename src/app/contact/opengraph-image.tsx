import { site } from "#content";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Contact Tasnim Ahmed";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({
    label: [{ text: site.contactPage.label, channel: "ch1" }],
    title: site.contactPage.title,
    subtitle: site.email,
  });
}
