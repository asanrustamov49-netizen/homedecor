import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Link } from "@/lib/i18n/navigation";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 font-serif text-lg sm:gap-2.5 sm:text-2xl"
    >
      <Image
        src="/icons/logo-mark.svg"
        alt=""
        width={28}
        height={28}
        className="h-7 w-auto"
      />
      {siteConfig.name}
    </Link>
  );
}
