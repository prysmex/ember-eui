/**
 * The calendar date a typed or pasted text names, shared by `date` and
 * `dateTime`. No `Date` parsing and no `Intl` (both depend on the browser):
 * numbers in the field's order, or a month's name in English or Spanish.
 */
export interface Day {
  y: number;
  m: number;
  d: number;
}

const MONTHS: readonly (readonly string[])[] = [
  ['jan', 'january', 'ene', 'enero'],
  ['feb', 'february', 'febrero'],
  ['mar', 'march', 'marzo'],
  ['apr', 'april', 'abr', 'abril'],
  ['may', 'mayo'],
  ['jun', 'june', 'junio'],
  ['jul', 'july', 'julio'],
  ['aug', 'august', 'ago', 'agosto'],
  ['sep', 'sept', 'september', 'set', 'septiembre', 'setiembre'],
  ['oct', 'october', 'octubre'],
  ['nov', 'november', 'noviembre'],
  ['dec', 'december', 'dic', 'diciembre']
];

const MONTH_OF: ReadonlyMap<string, number> = new Map(
  MONTHS.flatMap((names, i) => names.map((name) => [name, i + 1] as const))
);

/** `21/12/2026`, `21-12-26`, `21.12.2026`. */
const NUMERIC = /^(\d{1,2})([/.-])(\d{1,2})\2(\d{4}|\d{2})$/;
/** `21 Dec 2026`, `21-dic-26`, `21 de diciembre de 2026`. */
const DAY_FIRST =
  /^(\d{1,2})(?:[\s/.-]+(?:de\s+)?)?([a-z]+)\.?,?(?:[\s/.-]+(?:del?\s+)?)?(\d{4}|\d{2})$/;
/** `Dec 21, 2026`, `December 21 2026`. */
const MONTH_FIRST = /^([a-z]+)\.?[\s/-]*(\d{1,2})[,\s/-]+(\d{4}|\d{2})$/;

/** Two digits: 00 to 68 are 2000 to 2068, 69 to 99 are 1969 to 1999. */
function yearOf(text: string): number {
  const year = Number(text);
  if (text.length > 2) return year;
  return year > 68 ? 1900 + year : 2000 + year;
}

/** The date `text` names, not checked against the calendar; null when it names none. */
export function readDay(text: string, order: 'dmy' | 'mdy'): Day | null {
  const trimmed = text.trim().toLowerCase();
  let match = NUMERIC.exec(trimmed);
  if (match) {
    const a = Number(match[1]);
    const b = Number(match[3]);
    const y = yearOf(match[4]!);
    return order === 'dmy' ? { y, m: b, d: a } : { y, m: a, d: b };
  }
  match = DAY_FIRST.exec(trimmed);
  if (match) {
    const m = MONTH_OF.get(match[2]!);
    return m ? { y: yearOf(match[3]!), m, d: Number(match[1]) } : null;
  }
  match = MONTH_FIRST.exec(trimmed);
  if (match) {
    const m = MONTH_OF.get(match[1]!);
    return m ? { y: yearOf(match[3]!), m, d: Number(match[2]) } : null;
  }
  return null;
}
