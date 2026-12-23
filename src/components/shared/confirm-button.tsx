"use client";

import { useTranslations } from "next-intl";
import { AlertDialog } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

type ConfirmDialogProps = {
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** Without a trigger the dialog is opened by `open`. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  onConfirm,
  trigger,
  ...root
}: ConfirmDialogProps) {
  const t = useTranslations("Confirm");

  return (
    <AlertDialog.Root {...root}>
      {trigger && <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>}
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="menu-overlay fixed inset-0 z-50 bg-black/40" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-1/2 gap-4 rounded-lg bg-background p-6">
          <AlertDialog.Title className="font-display text-xl">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">
            {text}
          </AlertDialog.Description>
          <div className="mt-2 flex flex-wrap justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline">
                {t("cancel")}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" variant="destructive" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

type ConfirmButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> &
  Pick<ConfirmDialogProps, "title" | "text" | "confirmLabel" | "onConfirm">;

/** A button for actions that are hard to undo. */
export function ConfirmButton({
  title,
  text,
  confirmLabel,
  onConfirm,
  ...props
}: ConfirmButtonProps) {
  return (
    <ConfirmDialog
      title={title}
      text={text}
      confirmLabel={confirmLabel}
      onConfirm={onConfirm}
      trigger={<Button type="button" {...props} />}
    />
  );
}
