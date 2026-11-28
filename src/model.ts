export const STORAGE_KEY = 'michi-finanzas-v1';
export const CATEGORIES = [
  { id: 'hogar', name: 'Hogar y servicios', color: '#8270ce' },
  { id: 'comida', name: 'Alimentación', color: '#edb477' },
  { id: 'transporte', name: 'Transporte', color: '#79bcae' },
  { id: 'gustitos', name: 'Gustitos y antojos', color: '#dfa2b6' },
  { id: 'salud', name: 'Salud y bienestar', color: '#83acd5' },
  { id: 'educacion', name: 'Educación', color: '#b2a2dd' },
  { id: 'mascotas', name: 'Mis michis', color: '#bdc97e' },
  { id: 'otros', name: 'Otros', color: '#a4a5b5' },
] as const;
export type Category = (typeof CATEGORIES)[number]['id'];
export type Kind = 'income' | 'fixed' | 'variable' | 'ant';
export type Currency = 'PEN' | 'COP' | 'USD';
export type Transaction = {
  id: string;
  name: string;
  amount: number;
  date: string;
  kind: Kind;
  category: Category;
  note: string;
  recurringId?: string;
  recurringMonth?: string;
};
export type Recurring = {
  id: string;
  name: string;
  amount: number;
  day: number;
  category: Category;
};
export type Goal = { id: string; name: string; target: number; saved: number; emoji: string };
export type Data = {
  version: 1;
  currency: Currency;
  transactions: Transaction[];
  recurring: Recurring[];
  budgets: Partial<Record<Category, number>>;
  goals: Goal[];
};
export const KIND_LABELS: Record<Kind, string> = {
  income: 'Ingreso',
  fixed: 'Gasto fijo',
  variable: 'Gasto variable',
  ant: 'Gasto hormiga',
};
export const emptyData = (): Data => ({
  version: 1,
  currency: 'PEN',
  transactions: [],
  recurring: [],
  budgets: {},
  goals: [],
});
export const uid = () => crypto.randomUUID();
export function today(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export const currentMonth = () => today().slice(0, 7);
export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number);
  return today(new Date(y, m - 1 + delta, 1)).slice(0, 7);
}
export function monthLabel(month: string) {
  return new Date(`${month}-15T12:00:00`).toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });
}
export function shortDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
  });
}
export const money = (value: number, currency: Currency = 'PEN') =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
export function parseAmount(value: string) {
  if (!/^\d{1,9}([.,]\d{1,2})?$/.test(value.trim())) return NaN;
  return Math.round(Number(value.replace(',', '.')) * 100);
}
export const inputAmount = (value: number) => (value / 100).toFixed(2);
export function totals(transactions: Transaction[]) {
  const income = transactions.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.kind !== 'income')
    .reduce((s, t) => s + t.amount, 0);
  const ant = transactions.filter((t) => t.kind === 'ant').reduce((s, t) => s + t.amount, 0);
  return {
    income,
    expenses,
    balance: income - expenses,
    ant,
    savingsRate: income ? Math.round(((income - expenses) / income) * 100) : 0,
  };
}
export const forMonth = (data: Data, month: string) =>
  data.transactions.filter((t) => t.date.startsWith(month));
export function dueDate(month: string, day: number) {
  const [y, m] = month.split('-').map(Number);
  return `${month}-${String(Math.min(day, new Date(y, m, 0).getDate())).padStart(2, '0')}`;
}
export function isPaid(data: Data, id: string, month: string) {
  return data.transactions.some(
    (t) => t.recurringId === id && (t.recurringMonth || t.date.slice(0, 7)) === month,
  );
}
export function payRecurring(
  data: Data,
  recurring: Recurring,
  month: string,
  date = today(),
): Data {
  if (isPaid(data, recurring.id, month)) return data;
  const paymentDate = date.startsWith(month) ? date : dueDate(month, recurring.day);
  return {
    ...data,
    transactions: [
      ...data.transactions,
      {
        id: uid(),
        name: recurring.name,
        amount: recurring.amount,
        date: paymentDate,
        kind: 'fixed',
        category: recurring.category,
        note: `Pago de ${monthLabel(month)}`,
        recurringId: recurring.id,
        recurringMonth: month,
      },
    ],
  };
}
export function categoryTotals(transactions: Transaction[]) {
  return CATEGORIES.map((c) => ({
    ...c,
    value: transactions
      .filter((t) => t.kind !== 'income' && t.category === c.id)
      .reduce((s, t) => s + t.amount, 0),
  }));
}
export function dailyFlow(transactions: Transaction[], month: string) {
  const [year, m] = month.split('-').map(Number);
  const days = new Date(year, m, 0).getDate();
  let income = 0,
    expenses = 0;
  return Array.from({ length: days }, (_, i) => {
    const day = String(i + 1).padStart(2, '0');
    const sum = totals(transactions.filter((t) => t.date === `${month}-${day}`));
    income += sum.income;
    expenses += sum.expenses;
    return { day: i + 1, Ingresos: income / 100, Gastos: expenses / 100 };
  });
}
export function demoData(month: string): Data {
  const data = emptyData();
  const rows: [string, number, number, Kind, Category][] = [
    ['Sueldo del mes', 2500, 1, 'income', 'otros'],
    ['Proyecto freelance', 450, 12, 'income', 'otros'],
    ['Alquiler de mi depa', 650, 2, 'fixed', 'hogar'],
    ['Internet', 89, 5, 'fixed', 'hogar'],
    ['Compras de la semana', 148.5, 6, 'variable', 'comida'],
    ['Luz y agua', 115, 8, 'fixed', 'hogar'],
    ['Una salida bonita', 85, 13, 'variable', 'gustitos'],
    ['Transporte de la semana', 42, 14, 'variable', 'transporte'],
    ['Cafecito de la tarde', 12.5, 17, 'ant', 'gustitos'],
    ['Comidita para mi michi', 68, 18, 'variable', 'mascotas'],
    ['Compras del mercado', 95, 20, 'variable', 'comida'],
    ['Un antojito', 8, 22, 'ant', 'gustitos'],
    ['Cafecito con amigas', 16, 24, 'ant', 'gustitos'],
    ['Plan del celular', 39.9, 25, 'fixed', 'hogar'],
  ];
  data.transactions = rows.map(([name, amount, day, kind, category]) => ({
    id: uid(),
    name,
    amount: Math.round(amount * 100),
    date: dueDate(month, day),
    kind,
    category,
    note: '',
  }));
  data.recurring = [
    { id: uid(), name: 'Internet', amount: 8900, day: 5, category: 'hogar' },
    { id: uid(), name: 'Plan del celular', amount: 3990, day: 25, category: 'hogar' },
    { id: uid(), name: 'Alquiler de mi depa', amount: 65000, day: 2, category: 'hogar' },
  ];
  data.recurring.forEach((r) => {
    const t = data.transactions.find((t) => t.name === r.name);
    if (t) {
      t.recurringId = r.id;
      t.recurringMonth = month;
    }
  });
  data.goals = [
    { id: uid(), name: 'Mi próximo viajecito', target: 200000, saved: 85000, emoji: '✈️' },
    { id: uid(), name: 'Mi colchoncito de paz', target: 300000, saved: 120000, emoji: '🌱' },
  ];
  data.budgets = {
    hogar: 100000,
    comida: 45000,
    gustitos: 20000,
    transporte: 15000,
    mascotas: 10000,
  };
  return data;
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return (
    !isNaN(date.getTime()) &&
    today(date) === value &&
    value >= '2000-01-01' &&
    value <= '2100-12-31'
  );
}
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const textField = (v: unknown, max = 100): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const amountField = (v: unknown, zero = false): v is number =>
  Number.isSafeInteger(v) && Number(v) >= (zero ? 0 : 1) && Number(v) <= 99999999999;
const categoryField = (v: unknown): v is Category => CATEGORIES.some((c) => c.id === v);
function uniqueIds(rows: { id: string }[]) {
  return new Set(rows.map((r) => r.id)).size === rows.length;
}
export function validateData(value: unknown): Data {
  const fail = () => {
    throw new Error(
      'La copia no es válida o pertenece a una versión incompatible. Tus datos actuales están intactos.',
    );
  };
  if (
    !object(value) ||
    value.version !== 1 ||
    !['PEN', 'COP', 'USD'].includes(String(value.currency))
  )
    return fail();
  if (
    !Array.isArray(value.transactions) ||
    !Array.isArray(value.recurring) ||
    !Array.isArray(value.goals) ||
    !object(value.budgets)
  )
    return fail();
  if (value.transactions.length > 50000 || value.recurring.length > 500 || value.goals.length > 500)
    return fail();
  const transactions: Transaction[] = value.transactions.map((t) => {
    if (
      !object(t) ||
      !textField(t.id) ||
      !textField(t.name) ||
      !amountField(t.amount) ||
      !validDate(t.date) ||
      !['income', 'fixed', 'variable', 'ant'].includes(String(t.kind)) ||
      !categoryField(t.category) ||
      typeof t.note !== 'string' ||
      t.note.length > 500
    )
      return fail();
    if (t.recurringId !== undefined && (!textField(t.recurringId) || t.kind !== 'fixed'))
      return fail();
    if (
      t.recurringMonth !== undefined &&
      (typeof t.recurringMonth !== 'string' ||
        !validDate(`${t.recurringMonth}-01`) ||
        !t.recurringId)
    )
      return fail();
    return {
      id: t.id,
      name: t.name,
      amount: t.amount,
      date: t.date,
      kind: t.kind as Kind,
      category: t.category,
      note: t.note,
      ...(t.recurringId
        ? {
            recurringId: t.recurringId as string,
            recurringMonth: (t.recurringMonth || t.date.slice(0, 7)) as string,
          }
        : {}),
    };
  });
  const recurring: Recurring[] = value.recurring.map((r) => {
    if (
      !object(r) ||
      !textField(r.id) ||
      !textField(r.name) ||
      !amountField(r.amount) ||
      !Number.isInteger(r.day) ||
      Number(r.day) < 1 ||
      Number(r.day) > 31 ||
      !categoryField(r.category)
    )
      return fail();
    return { id: r.id, name: r.name, amount: r.amount, day: Number(r.day), category: r.category };
  });
  const goals: Goal[] = value.goals.map((g) => {
    if (
      !object(g) ||
      !textField(g.id) ||
      !textField(g.name) ||
      !amountField(g.target) ||
      !amountField(g.saved, true) ||
      !['✈️', '🌱', '🏡', '🐱', '💻', '✨'].includes(String(g.emoji))
    )
      return fail();
    return { id: g.id, name: g.name, target: g.target, saved: g.saved, emoji: g.emoji as string };
  });
  const budgets: Data['budgets'] = {};
  for (const [key, valueAmount] of Object.entries(value.budgets)) {
    if (!categoryField(key) || !amountField(valueAmount)) return fail();
    budgets[key] = valueAmount;
  }
  if (![transactions, recurring, goals].every(uniqueIds)) return fail();
  const payments = transactions
    .filter((t) => t.recurringId)
    .map((t) => `${t.recurringId}:${t.recurringMonth}`);
  if (new Set(payments).size !== payments.length) return fail();
  return {
    version: 1,
    currency: value.currency as Currency,
    transactions,
    recurring,
    goals,
    budgets,
  };
}
export function loadData(): { data: Data; error: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { data: raw ? validateData(JSON.parse(raw)) : emptyData(), error: null };
  } catch {
    return {
      data: emptyData(),
      error:
        'No pudimos leer tus datos guardados. No los sobrescribiremos. Descarga el archivo de recuperación desde Ajustes o importa una copia válida.',
    };
  }
}
export function saveData(data: Data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
export function toCSV(rows: Transaction[], currency: Currency) {
  const escape = (value: string) =>
    `"${(/^[=+\-@\t\r]/.test(value) ? "'" : '') + value.replaceAll('"', '""')}"`;
  return (
    '\uFEFF' +
    [
      ['Fecha', 'Descripción', 'Tipo', 'Categoría', 'Monto', 'Moneda', 'Nota'],
      ...rows.map((t) => [
        t.date,
        t.name,
        KIND_LABELS[t.kind],
        CATEGORIES.find((c) => c.id === t.category)!.name,
        (t.amount / 100).toFixed(2),
        currency,
        t.note,
      ]),
    ]
      .map((row) => row.map(escape).join(';'))
      .join('\r\n')
  );
}
export function download(content: string, filename: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
