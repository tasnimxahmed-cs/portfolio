import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "All Projects by Tasnim Ahmed";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({
    label: [{ text: "CH1 Software", channel: "ch1" }],
    title: "All Projects",
    subtitle: "Things I've built and shipped",
  });
}
