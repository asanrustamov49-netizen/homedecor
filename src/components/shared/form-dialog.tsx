"use client";

import { cn } from "cn";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm-button";

export type FormDialogControls = {
  close: () => void;
  /** A changed form is not closed without a question. */
  setDirty: (isDirty: boolean) => void;
};

type FormDialogProps = {
  trigger: ReactNode;
  title: string;
  className?: string;
  children: (controls: FormDialogControls) => ReactNode;
};

/** A window with a form: the whole screen of a phone, a panel on a computer. */
export function FormDialog({
  trigger,
  title,
  className,
  children,
}: FormDialogProps) {
  const t = useTranslations("Confirm");
  const [isOpen, setIsOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  function close() {
    setIsOpen(false);
    setIsDirty(false);
  }

  // Next.js keeps a left page hidden, so it would reopen with the window.
  useEffect(() => close, []);

  function change(open: boolean) {
    if (open) {
      setIsOpen(true);
    } else if (isDirty) {
      setIsAsking(true);
    } else {
      close();
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={change}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay fixed inset-0 z-40 bg-footer/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "dialog-panel fixed inset-0 z-50 m-auto flex flex-col bg-background outline-none sm:h-fit sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] sm:max-w-3xl sm:overflow-hidden sm:rounded-lg",
            className,
          )}
        >
          <div className="flex items-center justify-between gap-4 border-b border-border py-2 pr-3 pl-5 sm:py-3 sm:pl-7">
            <Dialog.Title className="text-xl">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("close")}
                data-hint={t("close")}
              >
                <X aria-hidden className="size-5" strokeWidth={1.75} />
              </Button>
            </Dialog.Close>
          </div>
          {children({ close, setDirty: setIsDirty })}
          <ConfirmDialog
            open={isAsking}
            onOpenChange={setIsAsking}
            title={t("closeTitle")}
            text={t("closeText")}
            confirmLabel={t("closeConfirm")}
            onConfirm={close}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
