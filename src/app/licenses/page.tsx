import { LegalPage, legalMetadata } from "@/components/legal-page";

export const metadata = legalMetadata("Licenses", "License terms for stock a cappella arrangements.");

export default function LicensesPage() {
  return <LegalPage title="Licenses" todo={["arrangement license terms from Tas: who can use the files and how"]} />;
}
