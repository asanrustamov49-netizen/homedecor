const MAX_WORDS = 6;
const LONG_WORD = 5;
const ENDING = /(ов|ев|[аеёиоуыэюяйь]+)$/;

/** "диваны" and "диван" must find the same products. */
function toStem(word: string) {
  const stem = word.replace(ENDING, "");
  return word.length >= LONG_WORD && stem.length >= 3 ? stem : word;
}

/** Words of a search query without endings. */
export function toSearchStems(text: string): string[] {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.slice(0, MAX_WORDS).map(toStem);
}

/** Keys of the attributes that a word names, for example "зелёные": green. */
export function findKeysByName<Key extends string>(
  stem: string,
  dictionaries: Record<Key, string>[],
): Key[] {
  const plain = (text: string) => text.replaceAll("ё", "е");
  const keys = dictionaries.flatMap((names) =>
    (Object.keys(names) as Key[]).filter((key) =>
      toSearchStems(names[key]).some((name) => plain(name) === plain(stem)),
    ),
  );
  return [...new Set(keys)];
}
