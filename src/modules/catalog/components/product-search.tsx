"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Input } from "@/components/ui/field";
import type { CategoryLink } from "./search-suggestions";

// The code of the window arrives when it is about to be needed or when the page
// has long been ready, so it does not compete with the photos.
const PRELOAD_DELAY_MS = 3000;
const loadWindow = () => import("./search-window");
const SearchWindow = dynamic(loadWindow);

type FieldRef = RefObject<HTMLInputElement | null>;

/** Shows the words of the address in the field of the header. */
function FieldFromAddress({ fieldRef }: { fieldRef: FieldRef }) {
  const query = useSearchParams().get("q") ?? "";

  useEffect(() => {
    const field = fieldRef.current;
    // Not over the words somebody is typing right now.
    if (field && field !== document.activeElement) {
      field.value = query;
    }
  }, [fieldRef, query]);

  return null;
}

/**
 * The main search of the shop. The field of the header opens a window with
 * suggestions. Until JavaScript loads it is a plain form that opens the results.
 */
export function ProductSearch({ categories }: { categories: CategoryLink[] }) {
  const t = useTranslations("Search");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const [initialText, setInitialText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);

  const open = useCallback(() => {
    setInitialText(fieldRef.current?.value ?? "");
    setWasOpened(true);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const preload = setTimeout(loadWindow, PRELOAD_DELAY_MS);
    // Somebody was faster than the page and is already typing.
    const field = fieldRef.current;
    const isTyping = field === document.activeElement && field?.value;
    const timer = isTyping ? setTimeout(open) : undefined;
    return () => {
      clearTimeout(preload);
      clearTimeout(timer);
      // Next.js keeps a left page hidden, so it would reopen with the window.
      setIsOpen(false);
    };
  }, [open]);

  return (
    <>
      <form
        ref={formRef}
        action={`/${locale}/search`}
        role="search"
        onPointerEnter={loadWindow}
        onFocus={loadWindow}
        onSubmit={(event) => {
          event.preventDefault();
          open();
        }}
        className={isOpen ? "invisible relative" : "relative"}
      >
        <Input
          ref={fieldRef}
          type="search"
          name="q"
          maxLength={100}
          autoComplete="off"
          aria-label={t("label")}
          aria-haspopup="dialog"
          placeholder={t("placeholder")}
          onClick={open}
          onChange={open}
          className="h-12 cursor-pointer rounded-full border-transparent bg-white pr-14 pl-5"
        />
        <button
          type="submit"
          aria-label={t("submit")}
          data-hint={t("submit")}
          className="absolute top-1 right-1 grid size-10 place-items-center rounded-full bg-saffron text-foreground transition-colors hover:bg-mint"
        >
          <Search aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
        <Suspense fallback={null}>
          <FieldFromAddress fieldRef={fieldRef} />
        </Suspense>
      </form>
      {wasOpened && (
        <SearchWindow
          open={isOpen}
          onOpenChange={setIsOpen}
          initialText={initialText}
          categories={categories}
          headerFormRef={formRef}
        />
      )}
    </>
  );
}
