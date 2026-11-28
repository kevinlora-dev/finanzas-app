import { describe, expect, it } from 'vitest';
import { emptyData, type Transaction } from './model';
import { mergeData, sameValue, SyncConflict } from './sync';

const first: Transaction = {
  id: 'first',
  name: 'Compras',
  amount: 2000,
  date: '2026-11-27',
  kind: 'variable',
  category: 'comida',
  note: '',
};
const second: Transaction = {
  ...first,
  id: 'second',
  name: 'Bus',
  category: 'transporte',
  amount: 500,
};

describe('Sincronización entre dispositivos', () => {
  it('conserva ingresos independientes de laptop y celular', () => {
    const base = emptyData();
    const merged = mergeData(
      base,
      { ...base, transactions: [first] },
      { ...base, transactions: [second] },
    );
    expect(merged.transactions.map((t) => t.id).sort()).toEqual(['first', 'second']);
  });
  it('no repite un guardado cuyo resultado de red fue incierto', () => {
    const desired = { ...emptyData(), transactions: [first] };
    expect(mergeData(emptyData(), desired, desired)).toEqual(desired);
  });
  it('impide que una edición antigua sobrescriba una nueva del mismo movimiento', () => {
    const base = { ...emptyData(), transactions: [first] };
    expect(() =>
      mergeData(
        base,
        { ...base, transactions: [{ ...first, amount: 3000 }] },
        { ...base, transactions: [{ ...first, amount: 4000 }] },
      ),
    ).toThrow(SyncConflict);
  });
  it('no resucita un movimiento eliminado mientras estaba abierto el editor', () => {
    const base = { ...emptyData(), transactions: [first] };
    expect(() =>
      mergeData(base, { ...base, transactions: [{ ...first, amount: 3000 }] }, emptyData()),
    ).toThrow(SyncConflict);
  });
  it('fusiona una eliminación y un movimiento nuevo sin borrar el nuevo', () => {
    const base = { ...emptyData(), transactions: [first] };
    const latest = { ...base, transactions: [first, second] };
    expect(mergeData(base, emptyData(), latest).transactions).toEqual([second]);
  });
  it('conserva presupuestos independientes y detecta límites en conflicto', () => {
    const base = emptyData();
    expect(
      mergeData(
        base,
        { ...base, budgets: { hogar: 10000 } },
        { ...base, budgets: { comida: 5000 } },
      ).budgets,
    ).toEqual({ comida: 5000, hogar: 10000 });
    expect(() =>
      mergeData(
        base,
        { ...base, budgets: { hogar: 10000 } },
        { ...base, budgets: { hogar: 9000 } },
      ),
    ).toThrow(SyncConflict);
  });
  it('no sobrescribe aportes simultáneos a una misma meta', () => {
    const goal = { id: 'g', name: 'Viaje', target: 50000, saved: 1000, emoji: '✈️' };
    const base = { ...emptyData(), goals: [goal] };
    expect(() =>
      mergeData(
        base,
        { ...base, goals: [{ ...goal, saved: 2000 }] },
        { ...base, goals: [{ ...goal, saved: 3000 }] },
      ),
    ).toThrow(SyncConflict);
  });
  it('evita dos pagos distintos del mismo compromiso y mes', () => {
    const payment: Transaction = {
      ...first,
      kind: 'fixed',
      recurringId: 'r',
      recurringMonth: '2026-11',
    };
    const base = emptyData();
    expect(() =>
      mergeData(
        base,
        { ...base, transactions: [payment] },
        { ...base, transactions: [{ ...payment, id: 'remote-payment' }] },
      ),
    ).toThrow(SyncConflict);
  });
  it('no restaura una copia por encima de cambios hechos después de la confirmación', () => {
    const base = emptyData();
    expect(() =>
      mergeData(
        base,
        { ...base, transactions: [first] },
        { ...base, transactions: [second] },
        true,
      ),
    ).toThrow(SyncConflict);
    expect(mergeData(base, { ...base, transactions: [first] }, base, true).transactions).toEqual([
      first,
    ]);
  });
  it('la comparación de objetos no depende del orden de sus propiedades', () => {
    expect(sameValue({ a: 1, b: { c: 2 } }, { b: { c: 2 }, a: 1 })).toBe(true);
    expect(sameValue({ a: undefined }, {})).toBe(false);
    expect(sameValue([1, 2], [2, 1])).toBe(false);
  });
});
