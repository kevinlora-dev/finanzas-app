import { validateData, type Data } from './model';

export class SyncConflict extends Error {
  constructor() {
    super(
      'Este registro cambió en otro dispositivo. Tu cambio no se guardó. Cierra el formulario, revisa la versión actualizada y vuelve a editarlo.',
    );
    this.name = 'SyncConflict';
  }
}

export function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => sameValue(v, b[i]))
    );
  }
  const left = a as Record<string, unknown>,
    right = b as Record<string, unknown>;
  return (
    Object.keys(left).length === Object.keys(right).length &&
    Object.keys(left).every((key) => Object.hasOwn(right, key) && sameValue(left[key], right[key]))
  );
}

function mergeValue<T>(base: T, desired: T, latest: T): T {
  if (sameValue(base, desired)) return latest;
  if (!sameValue(base, latest) && !sameValue(desired, latest)) throw new SyncConflict();
  return desired;
}

function mergeRows<T extends { id: string }>(base: T[], desired: T[], latest: T[]): T[] {
  const before = new Map(base.map((row) => [row.id, row]));
  const after = new Map(desired.map((row) => [row.id, row]));
  const result = new Map(latest.map((row) => [row.id, row]));
  for (const id of new Set([...before.keys(), ...after.keys()])) {
    const merged = mergeValue(before.get(id), after.get(id), result.get(id));
    if (merged === undefined) result.delete(id);
    else result.set(id, merged);
  }
  return [...result.values()];
}

/** Three-way merge: independent changes survive; competing edits never silently overwrite. */
export function mergeData(base: Data, desired: Data, latest: Data, replace = false): Data {
  validateData(desired);
  if (replace) {
    if (!sameValue(base, latest) && !sameValue(desired, latest)) throw new SyncConflict();
    return desired;
  }
  const budgets: Data['budgets'] = { ...latest.budgets };
  for (const category of new Set([
    ...Object.keys(base.budgets),
    ...Object.keys(desired.budgets),
  ]) as Set<keyof Data['budgets']>) {
    const limit = mergeValue(
      base.budgets[category],
      desired.budgets[category],
      latest.budgets[category],
    );
    if (limit === undefined) delete budgets[category];
    else budgets[category] = limit;
  }
  const result: Data = {
    version: 1,
    currency: mergeValue(base.currency, desired.currency, latest.currency),
    transactions: mergeRows(base.transactions, desired.transactions, latest.transactions),
    recurring: mergeRows(base.recurring, desired.recurring, latest.recurring),
    goals: mergeRows(base.goals, desired.goals, latest.goals),
    budgets,
  };
  try {
    return validateData(result);
  } catch {
    throw new SyncConflict();
  }
}
