import { caseStudies } from "#content";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Case Study by Tasnim Ahmed";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = caseStudies.find((c) => c.slug === slug);
  return renderOg({
    label: [{ text: study?.label ?? "Case Study", channel: "ch1" }],
    title: study?.title ?? "Case Study",
    subtitle: "Case Study · Tasnim Ahmed",
  });
}
