const TYIYN_IN_SOM = 100;
const NO_BREAK_SPACE = "\u00a0";

/** Both languages write prices the same way: 68 500 сом. */
export function formatPrice(tyiyn: number): string {
  const soms = Math.floor(tyiyn / TYIYN_IN_SOM);
  const rest = tyiyn % TYIYN_IN_SOM;
  const grouped = String(soms).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    NO_BREAK_SPACE,
  );
  const fraction = rest > 0 ? `,${String(rest).padStart(2, "0")}` : "";

  return `${grouped}${fraction}${NO_BREAK_SPACE}сом`;
}
