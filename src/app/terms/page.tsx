import { LegalPage, legalMetadata } from "@/components/legal-page";

export const metadata = legalMetadata("Terms", "Terms of sale, including the refund policy for digital goods.");

export default function TermsPage() {
  return <LegalPage title="Terms" todo={["terms of sale from Tas, including the refund policy for digital goods"]} />;
}
