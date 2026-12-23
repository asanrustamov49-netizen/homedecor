"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

// Most visits never open the menu, so its code is loaded on demand.
const loadPanel = () => import("./mobile-menu-panel");
const MobileMenuPanel = dynamic(loadPanel);

export function MobileMenu({ children }: { children: ReactNode }) {
  const t = useTranslations("Header");
  const [open, setOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("openMenu")}
        data-hint={t("openMenu")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={loadPanel}
        onClick={() => {
          setWasOpened(true);
          setOpen(true);
        }}
        className="hover:bg-white/15 lg:hidden"
      >
        <Menu aria-hidden className="size-6" strokeWidth={2} />
      </Button>
      {wasOpened && (
        <MobileMenuPanel open={open} onOpenChange={setOpen}>
          {children}
        </MobileMenuPanel>
      )}
    </>
  );
}
