import { describe, expect, it } from 'vitest';
import {
  categoryTotals,
  dailyFlow,
  demoData,
  dueDate,
  emptyData,
  forMonth,
  parseAmount,
  payRecurring,
  shiftMonth,
  toCSV,
  totals,
  validateData,
  type Recurring,
  type Transaction,
} from './model';

const income: Transaction = {
  id: 'income',
  name: 'Sueldo',
  amount: 150000,
  date: '2026-11-01',
  kind: 'income',
  category: 'otros',
  note: '',
};
const ant: Transaction = {
  id: 'coffee',
  name: 'Café',
  amount: 1250,
  date: '2026-11-03',
  kind: 'ant',
  category: 'gustitos',
  note: '',
};
const recurring: Recurring = {
  id: 'internet',
  name: 'Internet',
  amount: 8900,
  category: 'hogar',
  day: 31,
};

describe('Dinero y meses', () => {
  it('opera con céntimos exactos y acepta coma decimal sin aceptar montos ambiguos', () => {
    expect(parseAmount('12,50')).toBe(1250);
    expect(parseAmount('0.29')).toBe(29);
    expect(parseAmount('1500')).toBe(150000);
    for (const invalid of ['-10', '12.345', '1e3', 'Infinity', '', '1,234.56'])
      expect(parseAmount(invalid)).toBeNaN();
  });
  it('calcula balance, gastos hormiga y proporciones sin contar ingresos como gastos', () => {
    expect(totals([income, ant])).toEqual({
      income: 150000,
      expenses: 1250,
      balance: 148750,
      ant: 1250,
      savingsRate: 99,
    });
    expect(totals([]).savingsRate).toBe(0);
    expect(totals([ant]).balance).toBe(-1250);
    expect(categoryTotals([income, ant]).find((c) => c.id === 'gustitos')?.value).toBe(1250);
  });
  it('separa meses y cruza años correctamente', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(
      forMonth(
        { ...emptyData(), transactions: [income, { ...ant, date: '2026-12-01' }] },
        '2026-11',
      ),
    ).toEqual([income]);
  });
  it('ajusta vencimientos a febrero y años bisiestos', () => {
    expect(dueDate('2026-02', 31)).toBe('2026-02-28');
    expect(dueDate('2028-02', 31)).toBe('2028-02-29');
    expect(dueDate('2026-04', 31)).toBe('2026-04-30');
  });
  it('construye un gráfico acumulado sin redondear el dinero guardado', () => {
    const flow = dailyFlow([income, ant], '2026-11');
    expect(flow).toHaveLength(30);
    expect(flow[1]).toEqual({ day: 2, Ingresos: 1500, Gastos: 0 });
    expect(flow[29]).toEqual({ day: 30, Ingresos: 1500, Gastos: 12.5 });
  });
});

describe('Gastos fijos', () => {
  it('crea exactamente un pago por compromiso y mes', () => {
    const first = payRecurring(emptyData(), recurring, '2026-11', '2026-11-20');
    const again = payRecurring(first, recurring, '2026-11', '2026-11-21');
    expect(again).toBe(first);
    expect(first.transactions[0]).toMatchObject({
      amount: 8900,
      date: '2026-11-20',
      recurringMonth: '2026-11',
      kind: 'fixed',
    });
    expect(payRecurring(again, recurring, '2026-12', '2026-11-20').transactions).toHaveLength(2);
  });
  it('registra meses anteriores en su fecha de vencimiento y admite reponer pagos eliminados', () => {
    const paid = payRecurring(emptyData(), recurring, '2026-02', '2026-11-20');
    expect(paid.transactions[0].date).toBe('2026-02-28');
    expect(
      payRecurring({ ...paid, transactions: [] }, recurring, '2026-02').transactions,
    ).toHaveLength(1);
  });
});

describe('Copias y exportaciones', () => {
  it('valida y reconstruye una copia completa sin perder sus datos', () => {
    const demo = demoData('2026-11');
    expect(validateData(JSON.parse(JSON.stringify(demo)))).toEqual(demo);
    expect(validateData(emptyData())).toEqual(emptyData());
  });
  it('rechaza fechas imposibles, montos corruptos y versiones desconocidas', () => {
    expect(() => validateData({ ...emptyData(), version: 2 })).toThrow();
    for (const patch of [
      { amount: -1 },
      { amount: 1.2 },
      { date: '2026-02-30' },
      { date: '2026-13-01' },
      { category: 'unknown' },
      { kind: 'unknown' },
    ]) {
      expect(() =>
        validateData({ ...emptyData(), transactions: [{ ...income, ...patch }] }),
      ).toThrow();
    }
  });
  it('rechaza IDs y pagos duplicados, y categorías no reconocidas', () => {
    expect(() => validateData({ ...emptyData(), transactions: [income, income] })).toThrow();
    const data = payRecurring(emptyData(), recurring, '2026-11');
    expect(() =>
      validateData({
        ...data,
        transactions: [...data.transactions, { ...data.transactions[0], id: 'different' }],
      }),
    ).toThrow();
    expect(() => validateData({ ...emptyData(), budgets: { desconocido: 100 } })).toThrow();
    expect(() =>
      validateData({
        ...emptyData(),
        goals: [{ id: 'a', name: 'Viaje', saved: -1, target: 1000, emoji: '✈️' }],
      }),
    ).toThrow();
  });
  it('escapa comillas y fórmulas en las celdas CSV', () => {
    const csv = toCSV([{ ...ant, name: '=SUM(A1)', note: 'Un "café"; rico\ncon amigas' }], 'PEN');
    expect(csv).toContain('"\'=SUM(A1)"');
    expect(csv).toContain('"Un ""café""; rico\ncon amigas"');
    expect(csv).toContain('"12.50";"PEN"');
  });
});
