"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useRouter } from "@/lib/i18n/navigation";
import { SearchSuggestions, type CategoryLink } from "./search-suggestions";

type SearchBoxProps = {
  initialText: string;
  categories: CategoryLink[];
  headerFormRef: RefObject<HTMLFormElement | null>;
  onClose: () => void;
};

/** Tells the animation where the field of the header is. */
function useFlightFromHeader(headerFormRef: SearchBoxProps["headerFormRef"]) {
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    const form = formRef.current;
    const panel = form?.closest<HTMLElement>("[role=dialog]");
    const header = headerFormRef.current?.getBoundingClientRect();
    if (!form || !panel || !header) {
      return;
    }
    // Offsets, unlike rectangles, do not change while the panel is moving.
    const left = form.offsetLeft;
    const top = form.offsetTop;
    const flight = {
      "--flight-x": header.left - panel.offsetLeft - left,
      "--flight-y": header.top - panel.offsetTop - top,
      "--field-top": top,
      "--field-left": left,
      "--field-right": Math.max(0, panel.offsetWidth - left - header.width),
    };
    for (const [name, value] of Object.entries(flight)) {
      panel.style.setProperty(name, `${value}px`);
    }
  }, [headerFormRef]);

  return formRef;
}

function SearchBox({
  initialText,
  categories,
  headerFormRef,
  onClose,
}: SearchBoxProps) {
  const t = useTranslations("Search");
  const close = useTranslations("Confirm");
  const router = useRouter();
  const formRef = useFlightFromHeader(headerFormRef);
  const [text, setText] = useState(initialText);
  const query = text.trim();

  return (
    <>
      <div className="flex items-center gap-1 border-b border-border p-3 pr-2 sm:gap-2 sm:p-4 sm:pr-3">
        <form
          ref={formRef}
          role="search"
          className="relative flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            if (query) {
              onClose();
              router.push(`/search?q=${encodeURIComponent(query)}`);
            }
          }}
        >
          <Input
            type="search"
            value={text}
            maxLength={100}
            autoComplete="off"
            enterKeyHint="search"
            aria-label={t("label")}
            placeholder={t("placeholder")}
            onChange={(event) => setText(event.target.value)}
            className="h-12 rounded-full bg-white pr-14 pl-5"
          />
          <button
            type="submit"
            aria-label={t("submit")}
            data-hint={t("submit")}
            className="absolute top-1 right-1 grid size-10 place-items-center rounded-full bg-saffron text-foreground transition-colors hover:bg-mint"
          >
            <Search aria-hidden className="size-5" strokeWidth={1.75} />
          </button>
        </form>
        <Dialog.Close asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={close("close")}
            data-hint={close("close")}
          >
            <X aria-hidden className="size-5" strokeWidth={1.75} />
          </Button>
        </Dialog.Close>
      </div>
      <SearchSuggestions query={query} categories={categories} />
    </>
  );
}

/** The arrows walk from the field through the suggestions and back. */
function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) {
    return;
  }
  const stops = [
    ...event.currentTarget.querySelectorAll<HTMLElement>("input, a"),
  ];
  const current = stops.findIndex((stop) => stop === document.activeElement);
  const next = stops[current + step];
  if (current >= 0 && next) {
    event.preventDefault();
    next.focus();
  }
}

type SearchWindowProps = Omit<SearchBoxProps, "onClose"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** The field flies here from the header and unfolds into a window. */
export default function SearchWindow({
  open,
  onOpenChange,
  headerFormRef,
  ...props
}: SearchWindowProps) {
  const t = useTranslations("Search");

  function closeOnNavigation(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest("a")) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-overlay fixed inset-0 z-40 bg-footer/60" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnNavigation}
          onKeyDown={moveWithArrows}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const field = (event.target as Element).querySelector("input");
            field?.focus();
            field?.setSelectionRange(field.value.length, field.value.length);
          }}
          onCloseAutoFocus={(event) => {
            // The button, not the field: a field would open the phone keyboard.
            event.preventDefault();
            headerFormRef.current?.querySelector("button")?.focus();
          }}
          className="search-window fixed inset-2 z-50 m-auto flex flex-col overflow-hidden rounded-lg bg-background outline-none sm:inset-0 sm:h-[min(40rem,calc(100dvh-4rem))] sm:w-[calc(100%-4rem)] sm:max-w-3xl"
        >
          <Dialog.Title className="sr-only">{t("label")}</Dialog.Title>
          <SearchBox
            {...props}
            headerFormRef={headerFormRef}
            onClose={() => onOpenChange(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
