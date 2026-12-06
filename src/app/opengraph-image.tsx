import { site } from "#content";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = `${site.name}: ${site.role}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({
    label: [
      { text: "CH1 Software", channel: "ch1" },
      { text: "CH2 A Cappella", channel: "ch2" },
    ],
    title: site.name,
    subtitle: site.role,
  });
}
