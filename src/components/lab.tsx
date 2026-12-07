import { site } from "#content";
import { LabPreview } from "@/components/lab-preview";

export function Lab() {
  return (
    <section id="lab" aria-labelledby="lab-title" className="border-y bg-bg-band">
      <LabPreview {...site.lab} />
    </section>
  );
}
