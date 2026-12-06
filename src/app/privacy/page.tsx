import { LegalPage, legalMetadata } from "@/components/legal-page";

export const metadata = legalMetadata("Privacy", "How this site handles your data.");

export default function PrivacyPage() {
  return <LegalPage title="Privacy" todo={["privacy policy from Tas"]} />;
}
