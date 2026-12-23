"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import type { MouseEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";

type MobileMenuPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export default function MobileMenuPanel({
  open,
  onOpenChange,
  children,
}: MobileMenuPanelProps) {
  const t = useTranslations("Header");

  function closeOnNavigation(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a")) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay fixed inset-0 z-40 bg-foreground/40" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnNavigation}
          className="menu-panel fixed inset-y-0 right-0 z-50 flex w-80 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-background p-5"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl">{t("menu")}</Dialog.Title>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("closeMenu")}
                data-hint={t("closeMenu")}
              >
                <X aria-hidden className="size-5" strokeWidth={1.5} />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
