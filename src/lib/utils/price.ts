const TYIYN_IN_SOM = 100;
const NO_BREAK_SPACE = "\u00a0";

/** Both languages write prices the same way: 68 500 сом. */
export function formatPrice(tyiyn: number): string {
  const soms = Math.floor(tyiyn / TYIYN_IN_SOM);
  const rest = tyiyn % TYIYN_IN_SOM;
  const grouped = String(soms).replace(/\B(?=(\d{3})+(?!\d))/g, NO_BREAK_SPACE);
  const fraction = rest > 0 ? `,${String(rest).padStart(2, "0")}` : "";

  return `${grouped}${fraction}${NO_BREAK_SPACE}сом`;
}

/** Reads a price typed by a person: "12 500,50" is 1 250 050 tyiyn. */
export function parsePrice(text: string): number | null {
  const match = /^(\d{1,10})(?:[.,](\d{1,2}))?$/.exec(text.replace(/\s/g, ""));
  return match
    ? Number(match[1]) * TYIYN_IN_SOM + Number((match[2] ?? "").padEnd(2, "0"))
    : null;
}

/** The opposite of parsePrice, for form fields. */
export function toPriceInput(tyiyn: number): string {
  const rest = tyiyn % TYIYN_IN_SOM;
  const soms = String(Math.floor(tyiyn / TYIYN_IN_SOM));
  return rest > 0 ? `${soms},${String(rest).padStart(2, "0")}` : soms;
}
