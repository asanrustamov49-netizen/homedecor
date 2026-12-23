"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function MobileMenu({ children }: { children: ReactNode }) {
  const t = useTranslations("Header");
  const [open, setOpen] = useState(false);

  function closeOnNavigation(event: React.MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a")) {
      setOpen(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("openMenu")}
          className="hover:bg-white/15 lg:hidden"
        >
          <Menu aria-hidden className="size-6" strokeWidth={2} />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnNavigation}
          className="fixed inset-y-0 right-0 z-50 flex w-80 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-background p-5"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl">{t("menu")}</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label={t("closeMenu")}>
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
