import { site } from "#content";
import { LabPreview } from "@/components/lab-preview";

export function Lab() {
  return (
    <section id="lab" aria-labelledby="lab-title" data-thread="Lab" data-channel="ch2" className="border-y bg-bg-band">
      <LabPreview {...site.lab} />
    </section>
  );
}
