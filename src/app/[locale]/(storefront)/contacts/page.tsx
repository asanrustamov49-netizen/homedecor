import { getInfoMetadata, InfoPage } from "@/modules/info/components/info-page";

export const generateMetadata = () => getInfoMetadata("contacts");

export default function ContactsPage() {
  return <InfoPage name="contacts" />;
}
