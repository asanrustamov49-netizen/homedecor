import { getInfoMetadata, InfoPage } from "@/modules/info/components/info-page";

export const generateMetadata = () => getInfoMetadata("about");

export default function AboutPage() {
  return <InfoPage name="about" />;
}
