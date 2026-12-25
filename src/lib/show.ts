import type { Lang } from '@/types/curriculum';

/** Single quotes like repr(), double ones when the text itself has a single quote. */
function pythonText(text: string): string {
  const quote = text.includes("'") && !text.includes('"') ? '"' : "'";
  const inside = JSON.stringify(text).slice(1, -1).replaceAll('\\"', '"');
  return quote + (quote === "'" ? inside.replaceAll("'", "\\'") : inside) + quote;
}

function show(value: unknown, lang: Lang, depth: number): string {
  const python = lang === 'py';
  if (typeof value === 'string') return python ? pythonText(value) : JSON.stringify(value);
  if (depth > 5) return '…';
  const next = (v: unknown) => show(v, lang, depth + 1);
  if (value instanceof Set) return `Set {${[...value].map(next).join(', ')}}`;
  if (value instanceof Map) return `Map {${[...value].map(([k, v]) => `${next(k)}: ${next(v)}`).join(', ')}}`;
  if (Array.isArray(value)) return `[${value.map(next).join(', ')}]`;
  if (python && typeof value === 'boolean') return value ? 'True' : 'False';
  if (python && (value === null || value === undefined)) return 'None';
  if (value && typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/** A value the way a learner would type it in this language. */
export function showValue(value: unknown, lang: Lang = 'js'): string {
  return show(value, lang, 0);
}

/** `fizzBuzz(5)` */
export const showCall = (fnName: string, args: unknown[], lang: Lang = 'js'): string => `${fnName}(${args.map((arg) => showValue(arg, lang)).join(', ')})`;
