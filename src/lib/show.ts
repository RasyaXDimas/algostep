function show(value: unknown, depth: number): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (depth > 5) return '…';
  const next = (v: unknown) => show(v, depth + 1);
  if (value instanceof Set) return `Set {${[...value].map(next).join(', ')}}`;
  if (value instanceof Map) return `Map {${[...value].map(([k, v]) => `${next(k)}: ${next(v)}`).join(', ')}}`;
  if (Array.isArray(value)) return `[${value.map(next).join(', ')}]`;
  if (value && typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/** A value the way a learner would type it. */
export function showValue(value: unknown): string {
  return show(value, 0);
}

/** `fizzBuzz(5)` */
export const showCall = (fnName: string, args: unknown[]): string => `${fnName}(${args.map(showValue).join(', ')})`;
