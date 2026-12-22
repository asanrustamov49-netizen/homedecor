import { getInfoMetadata, InfoPage } from "@/modules/info/components/info-page";

export const generateMetadata = () => getInfoMetadata("privacy");

export default function PrivacyPage() {
  return <InfoPage name="privacy" />;
}
