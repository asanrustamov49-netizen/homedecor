"use client";

import { useEffect, useState } from "react";

type Hint = { text: string; swatch?: string; anchor: DOMRect };

const DELAY = 350;
const GAP = 10;
const EDGE = 8;

function findAnchor(event: PointerEvent): HTMLElement | null {
  const target = event.target;
  if (!(target instanceof Element)) {
    return null;
  }

  const own = target.closest<HTMLElement>("[data-hint]");
  const card = target.closest("article, tr");
  if (own || !card) {
    return own;
  }

  // The link of a card or a table row covers it, so look under the link too.
  return (
    document
      .elementsFromPoint(event.clientX, event.clientY)
      .find(
        (element): element is HTMLElement =>
          element instanceof HTMLElement &&
          element.dataset.hint !== undefined &&
          card.contains(element),
      ) ?? null
  );
}

function place(node: HTMLElement | null, anchor: DOMRect) {
  if (!node) {
    return;
  }

  const { offsetWidth: width, offsetHeight: height } = node;
  const middle = anchor.left + anchor.width / 2;
  const right = document.documentElement.clientWidth - width - EDGE;
  const left = Math.max(EDGE, Math.min(middle - width / 2, right));
  const fitsAbove = anchor.top - height - GAP >= EDGE;

  node.dataset.side = fitsAbove ? "top" : "bottom";
  node.style.left = `${left}px`;
  node.style.top = `${fitsAbove ? anchor.top - height - GAP : anchor.bottom + GAP}px`;
  node.style.setProperty("--arrow", `${middle - left}px`);
}

/**
 * Shows the text of `data-hint` next to an element under the mouse or with the
 * keyboard focus. A hint only helps the eye: the element needs its own name.
 */
export function HintLayer() {
  const [hint, setHint] = useState<Hint | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let current: HTMLElement | null = null;
    let timer: number | undefined;
    let hiddenAt = 0;
    let isShown = false;

    function hide() {
      window.clearTimeout(timer);
      if (isShown) {
        isShown = false;
        hiddenAt = Date.now();
        setHint(null);
      }
    }

    function follow(anchor: HTMLElement | null) {
      if (anchor === current) {
        return;
      }

      hide();
      current = anchor;
      if (!anchor) {
        return;
      }

      // Moving along a row of buttons shows the next hint at once.
      const delay = Date.now() - hiddenAt < DELAY ? 0 : DELAY;
      timer = window.setTimeout(() => {
        const text = anchor.dataset.hint;
        if (text && anchor.isConnected) {
          isShown = true;
          setHint({
            text,
            swatch: anchor.dataset.hintSwatch,
            anchor: anchor.getBoundingClientRect(),
          });
        }
      }, delay);
    }

    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "mouse") {
          follow(findAnchor(event));
        }
      },
      options,
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => follow(null),
      options,
    );
    document.addEventListener(
      "focusin",
      ({ target }) => {
        if (target instanceof HTMLElement && target.matches(":focus-visible")) {
          follow(target.closest<HTMLElement>("[data-hint]"));
        }
      },
      options,
    );
    document.addEventListener("focusout", () => follow(null), options);
    // After these the hint stays away until the cursor comes back.
    document.addEventListener("pointerdown", hide, options);
    document.addEventListener("scroll", hide, { ...options, capture: true });
    document.addEventListener("keydown", hide, options);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  if (!hint) {
    return null;
  }

  return (
    <div
      key={`${hint.text} ${hint.anchor.left} ${hint.anchor.top}`}
      ref={(node) => place(node, hint.anchor)}
      aria-hidden
      className="hint"
    >
      {hint.swatch && (
        <span
          className="hint-swatch"
          style={{ backgroundColor: hint.swatch }}
        />
      )}
      {hint.text}
    </div>
  );
}
