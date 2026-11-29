import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { signOutCloud } from './cloud';
import { useCloudStore } from './useCloudStore';
import { CloudLoading } from './CloudLoading';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Cat,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Coffee,
  Download,
  FileJson,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  ReceiptText,
  Repeat2,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  Wallet,
  X,
  CircleAlert,
  PawPrint,
  PiggyBank,
} from 'lucide-react';
import {
  AmountInput,
  Brand,
  CategoryIcon,
  Empty,
  GoalForm,
  Login,
  LegalLinks,
  Michi,
  Modal,
  Progress,
  RecurringForm,
  TransactionForm,
} from './components';
import {
  CATEGORIES,
  KIND_LABELS,
  STORAGE_KEY,
  categoryTotals,
  currentMonth,
  dailyFlow,
  demoData,
  download,
  dueDate,
  emptyData,
  forMonth,
  isPaid,
  loadData,
  money,
  monthLabel,
  parseAmount,
  payRecurring,
  saveData,
  shiftMonth,
  shortDate,
  toCSV,
  today,
  totals,
  validateData,
  type Category,
  type Currency,
  type Data,
  type Goal,
  type Kind,
  type Recurring,
  type Transaction,
} from './model';

type Page = 'dashboard' | 'transactions' | 'recurring' | 'budgets' | 'goals' | 'settings';
type Dialog =
  | { type: 'transaction'; transaction?: Transaction; kind?: Kind }
  | { type: 'recurring'; recurring?: Recurring }
  | { type: 'goal'; goal?: Goal }
  | { type: 'contribution'; goal: Goal }
  | { type: 'budget'; category: Category }
  | { type: 'confirm'; title: string; text: string; action: () => void; label?: string }
  | { type: 'gift' }
  | { type: 'help' }
  | null;
const nav = [
  { id: 'dashboard', label: 'Mi resumen', icon: LayoutDashboard },
  { id: 'transactions', label: 'Movimientos', icon: ReceiptText },
  { id: 'recurring', label: 'Gastos fijos', icon: Repeat2 },
  { id: 'budgets', label: 'Presupuestos', icon: Wallet },
  { id: 'goals', label: 'Mis metas', icon: Target },
] as const;
const pageCopy: Record<Page, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Un poquito de orden, mucha tranquilidad.',
    subtitle: 'Cada pequeño paso cuenta. Aquí empieza el tuyo.',
  },
  transactions: {
    title: 'Tus movimientos, en un solo lugar.',
    subtitle: 'Lo que llega, lo que se va y lo que eliges disfrutar.',
  },
  recurring: {
    title: 'Lo de cada mes, bajo control.',
    subtitle: 'Tus compromisos habituales, sin olvidos ni sorpresas.',
  },
  budgets: {
    title: 'Dale un lugar a cada sol.',
    subtitle: 'Un plan flexible para disfrutar hoy y cuidar el mañana.',
  },
  goals: {
    title: 'Tus sueños también tienen un plan.',
    subtitle: 'Poquito a poquito, cada vez más cerca de eso que quieres.',
  },
  settings: { title: 'Este espacio es tuyo.', subtitle: 'Ajusta los detalles y cuida tus datos.' },
};
function getSession() {
  try {
    return sessionStorage.getItem('michi-session') === 'sandra';
  } catch {
    return false;
  }
}

export default function App({ session }: { session?: Session }) {
  const [initial] = useState(loadData);
  const [localData, setData] = useState<Data>(initial.data);
  const cloud = useCloudStore(session?.user.id || null);
  const data = session ? cloud.data : localData;
  const [storageError, setStorageError] = useState(initial.error);
  const [loggedIn, setLoggedIn] = useState(getSession);
  const [demo, setDemo] = useState<Data | null>(null);
  const [page, setPage] = useState<Page>('dashboard');
  const [month, setMonth] = useState(currentMonth);
  const [dialog, setDialog] = useState<Dialog>(null);
  const dialogBase = useRef<Data | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 800px)').matches);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pageNumber, setPageNumber] = useState(1);
  const [sort, setSort] = useState('newest');
  const uploadRef = useRef<HTMLInputElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const active = demo || data;
  const format = (value: number) => money(value, active.currency);
  const transactions = forMonth(active, month);
  const summary = totals(transactions);
  const spending = categoryTotals(transactions);
  const pending = active.recurring.filter((r) => !isPaid(active, r.id, month));
  const totalBudget = Object.values(active.budgets).reduce<number>((s, n) => s + (n || 0), 0);
  const budgetSpent = spending.filter((c) => active.budgets[c.id]).reduce((s, c) => s + c.value, 0);
  const filtered = transactions
    .filter(
      (t) =>
        (!search ||
          `${t.name} ${t.note}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es'))) &&
        (kindFilter === 'all' || t.kind === kindFilter) &&
        (categoryFilter === 'all' || t.category === categoryFilter),
    )
    .sort((a, b) =>
      sort === 'amount'
        ? b.amount - a.amount
        : sort === 'oldest'
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / 10));

  useEffect(() => {
    // Keep the version the editor opened against, even if another device syncs meanwhile.
    dialogBase.current = dialog ? data : null;
  }, [dialog]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 800px)');
    const resize = () => {
      setIsMobile(media.matches);
      if (!media.matches) setMobileOpen(false);
    };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', close);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', close);
    };
  }, [mobileOpen]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    setPageNumber(1);
  }, [search, kindFilter, categoryFilter, month, sort]);
  useEffect(() => {
    setPageNumber((n) => Math.min(n, pages));
  }, [pages]);
  useEffect(() => {
    if (session) return;
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        const result = loadData();
        setData(result.data);
        setStorageError(result.error);
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [session]);
  const notify = (message: string) => setToast(message);
  async function update(next: Data, message: string, recover = false) {
    if (demo) {
      setDemo(next);
      notify(message);
      setDialog(null);
      return;
    }
    if (!session && storageError && !recover) {
      notify('Primero recupera tus datos desde Ajustes. No hemos sobrescrito el archivo anterior.');
      return;
    }
    try {
      validateData(next);
      if (session) {
        await cloud.save(dialogBase.current || data, next, recover);
      } else {
        saveData(next);
        setData(next);
        setStorageError(null);
      }
      notify(message);
      setDialog(null);
    } catch (failure) {
      notify(
        session
          ? (failure as Error).message
          : 'No se pudo guardar. Revisa los datos o el espacio de almacenamiento y descarga una copia.',
      );
    }
  }
  const navigate = (next: Page) => {
    setPage(next);
    setMobileOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };
  const startDemo = () => {
    setDemo(demoData(currentMonth()));
    setMonth(currentMonth());
    setPage('dashboard');
    setDialog(null);
    notify('Estás explorando datos de ejemplo. Tus datos personales no cambian.');
  };
  const backup = () => {
    download(JSON.stringify(active, null, 2), `michi-${demo ? 'ejemplo-' : ''}${today()}.json`);
    notify('Copia de seguridad descargada. Guárdala en un lugar de confianza.');
  };
  function saveTransaction(transaction: Transaction) {
    const exists = active.transactions.some((t) => t.id === transaction.id);
    update(
      {
        ...active,
        transactions: exists
          ? active.transactions.map((t) => (t.id === transaction.id ? transaction : t))
          : [...active.transactions, transaction],
      },
      exists ? 'Movimiento actualizado.' : 'Un pasito más. Movimiento guardado.',
    );
    setMonth(transaction.date.slice(0, 7));
  }
  function removeTransaction(t: Transaction) {
    setDialog({
      type: 'confirm',
      title: '¿Eliminar este movimiento?',
      text: `Se eliminará «${t.name}» por ${format(t.amount)}.${t.recurringId ? ' Su gasto fijo volverá a estar pendiente este mes.' : ''}`,
      action: () =>
        update(
          { ...active, transactions: active.transactions.filter((row) => row.id !== t.id) },
          'Movimiento eliminado.',
        ),
    });
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('El archivo supera el límite de 10 MB.');
      const restored = validateData(JSON.parse(await file.text()));
      setDialog({
        type: 'confirm',
        title: 'Restaurar tu copia',
        text: `Esta copia contiene ${restored.transactions.length} movimientos, ${restored.recurring.length} gastos fijos y ${restored.goals.length} metas. Reemplazará ${demo ? 'los datos del ejemplo' : session ? 'los datos de tu cuenta en todos tus dispositivos' : 'los datos de este navegador'}. Descarga primero una copia si quieres conservarlos.`,
        label: 'Restaurar copia',
        action: () => update(restored, 'Tu copia se restauró correctamente.', true),
      });
    } catch (error) {
      notify(
        error instanceof SyntaxError
          ? 'El archivo no contiene un JSON válido. Tus datos siguen intactos.'
          : (error as Error).message,
      );
    }
    if (uploadRef.current) uploadRef.current.value = '';
  }
  function table(rows: Transaction[], compact = false) {
    return (
      <div className="table-scroll">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Movimiento</th>
              <th>Fecha</th>
              {!compact && <th>Tipo</th>}
              <th className="amount-col">Monto</th>
              <th>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id}>
                <td>
                  <div className="transaction-name">
                    <CategoryIcon category={t.category} income={t.kind === 'income'} />
                    <div>
                      <strong>{t.name}</strong>
                      <span>
                        {t.kind === 'income'
                          ? 'Ingreso'
                          : CATEGORIES.find((c) => c.id === t.category)?.name}
                        {t.note && !compact ? ` · ${t.note}` : ''}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="date-cell">{shortDate(t.date)}</td>
                {!compact && (
                  <td>
                    <span className={`type-badge ${t.kind}`}>{KIND_LABELS[t.kind]}</span>
                  </td>
                )}
                <td className={`amount-col ${t.kind === 'income' ? 'positive' : ''}`}>
                  {t.kind === 'income' ? '+' : '−'}
                  {format(t.amount)}
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      className="icon-button"
                      aria-label={`Editar ${t.name}`}
                      onClick={() => setDialog({ type: 'transaction', transaction: t })}
                    >
                      <Pencil size={15} />
                    </button>
                    {!compact && (
                      <button
                        className="icon-button danger-hover"
                        aria-label={`Eliminar ${t.name}`}
                        onClick={() => removeTransaction(t)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  function goalCard(goal: Goal, compact = false) {
    const percent = Math.round((goal.saved / goal.target) * 100);
    return (
      <div className={`goal-card ${compact ? 'compact' : 'panel'}`} key={goal.id}>
        <div className="goal-heading">
          <span className="goal-emoji">{goal.emoji}</span>
          <div>
            <h3>{goal.name}</h3>
            <span>
              {percent >= 100 ? '¡Lo lograste! A celebrar ✨' : 'Un sueño, muchos pequeños pasos'}
            </span>
          </div>
          {!compact && (
            <div className="row-actions">
              <button
                className="icon-button"
                aria-label={`Editar meta ${goal.name}`}
                onClick={() => setDialog({ type: 'goal', goal })}
              >
                <Pencil size={16} />
              </button>
              <button
                className="icon-button danger-hover"
                aria-label={`Eliminar meta ${goal.name}`}
                onClick={() =>
                  setDialog({
                    type: 'confirm',
                    title: '¿Eliminar esta meta?',
                    text: 'Se quitará el seguimiento de esta meta. Tus movimientos no cambiarán.',
                    action: () =>
                      update(
                        { ...active, goals: active.goals.filter((g) => g.id !== goal.id) },
                        'Meta eliminada.',
                      ),
                  })
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
        <div className="goal-numbers">
          <strong>
            {format(goal.saved)} <span>de {format(goal.target)}</span>
          </strong>
          <b>{percent}%</b>
        </div>
        <Progress value={percent} />
        {!compact && (
          <div className="goal-bottom">
            <span>
              {percent >= 100
                ? 'Sueño cumplido'
                : `Faltan ${format(Math.max(0, goal.target - goal.saved))}`}
            </span>
            <button
              className="button secondary small"
              onClick={() => setDialog({ type: 'contribution', goal })}
            >
              <Plus size={15} /> Añadir ahorro
            </button>
          </div>
        )}
      </div>
    );
  }

  const logout = async () => {
    if (session) {
      if (cloud.saving) {
        notify('Espera a que termine el guardado antes de salir.');
        return;
      }
      try {
        await signOutCloud();
      } catch (failure) {
        notify((failure as Error).message);
      }
      return;
    }
    setLoggedIn(false);
    setDemo(null);
    setMobileOpen(false);
    try {
      sessionStorage.removeItem('michi-session');
    } catch {
      /* Memory-only session. */
    }
  };
  if (session && !cloud.ready)
    return (
      <CloudLoading
        error={toast || cloud.error}
        retry={() => void cloud.refresh()}
        logout={() => void logout()}
      />
    );
  if (!session && !loggedIn)
    return (
      <Login
        onLogin={() => {
          setLoggedIn(true);
          try {
            sessionStorage.setItem('michi-session', 'sandra');
          } catch {
            /* Session remains in memory. */
          }
        }}
      />
    );

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Navegación principal"
        inert={isMobile && !mobileOpen}
      >
        <Brand />
        <button
          className="icon-button close-sidebar"
          onClick={() => setMobileOpen(false)}
          aria-label="Cerrar menú"
        >
          <X size={20} />
        </button>
        <div className="workspace-label">TU RINCONCITO FINANCIERO</div>
        <nav>
          {nav.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              aria-current={page === item.id ? 'page' : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={20} strokeWidth={1.7} />
              {item.label}
              {item.id === 'goals' && <span className="tiny-sparkle">✧</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-cat-card">
            <Michi variant="sleep" />
            <p>Vas bien, Sandra.</p>
            <span>
              Un pasito a la vez también
              <br />
              te lleva muy lejos.
            </span>
            <Heart size={13} />
          </div>
          <button
            className={`nav-item ${page === 'settings' ? 'active' : ''}`}
            onClick={() => navigate('settings')}
          >
            <Settings size={19} strokeWidth={1.7} />
            Ajustes
          </button>
          <button className="nav-item" onClick={() => setDialog({ type: 'help' })}>
            <CircleHelp size={19} strokeWidth={1.7} />
            Un poquito de ayuda
          </button>
          <div className="sidebar-profile">
            <span className="avatar">S</span>
            <div>
              <strong>Sandra Benavides</strong>
              <span>Este espacio es para ti ♡</span>
            </div>
            <button
              className="icon-button"
              aria-label="Cerrar sesión"
              onClick={() => void logout()}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button menu-toggle"
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
            <span>Mi espacio</span>
            <ChevronRight size={14} />
            <strong>
              {page === 'settings' ? 'Ajustes' : nav.find((n) => n.id === page)?.label}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="private-label">
              <ShieldCheck size={15} />{' '}
              {demo
                ? 'Ejemplo temporal'
                : session
                  ? cloud.saving
                    ? 'Guardando en tu cuenta…'
                    : !cloud.online
                      ? 'Sin conexión'
                      : cloud.error
                        ? 'Revisar sincronización'
                        : 'Guardado en tu cuenta'
                  : storageError
                    ? 'Revisa el almacenamiento'
                    : 'Modo local · Solo este dispositivo'}
            </span>
            <button
              className="icon-button notification-button"
              aria-label={`${pending.length} gastos fijos pendientes este mes`}
              onClick={() => navigate('recurring')}
            >
              <Bell size={19} />
              {pending.length > 0 && <span className="notification-dot" />}
            </button>
            <span className="avatar small">S</span>
          </div>
        </header>
        <main className="main-content" id="main-content" ref={mainRef}>
          {demo && (
            <div className="demo-banner">
              <div>
                <Sparkles size={17} />
                <strong>Modo de ejemplo</strong>
                <span>Explora con tranquilidad. Estos datos son ficticios.</span>
              </div>
              <button
                onClick={() => {
                  setDemo(null);
                  setMonth(currentMonth());
                  notify('Ya estás en tu espacio personal.');
                }}
              >
                Volver a mis datos <X size={15} />
              </button>
            </div>
          )}
          {session && !demo && (
            <div
              className={`cloud-status ${cloud.error || !cloud.online ? 'cloud-status--warning' : ''}`}
              role="status"
            >
              <ShieldCheck size={17} />
              <span>
                {cloud.saving
                  ? 'Guardando tus cambios…'
                  : !cloud.online
                    ? 'Sin conexión. Puedes consultar lo que ya cargó; necesitas internet para guardar.'
                    : cloud.error ||
                      `Tu cuenta está al día${cloud.lastSync ? ` · ${cloud.lastSync.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}` : ''}`}
              </span>
              <button
                className="text-button"
                disabled={cloud.saving || !cloud.online}
                onClick={() => void cloud.refresh()}
              >
                Actualizar
              </button>
            </div>
          )}
          {storageError && !demo && !session && (
            <div role="alert" className="storage-banner">
              <CircleAlert size={20} />
              <p>{storageError}</p>
              <button className="button secondary small" onClick={() => navigate('settings')}>
                Ir a Ajustes
              </button>
            </div>
          )}
          <section className="page-heading">
            <div>
              <div className="hello">
                {page === 'dashboard' ? 'QUÉ BONITO VERTE POR AQUÍ' : 'TUS FINANZAS, A TU RITMO'}
                <span>✦</span>
              </div>
              <h1>
                {page === 'dashboard' ? (
                  <>
                    Hola, Sandra <span className="greeting-star">✧</span>
                  </>
                ) : (
                  nav.find((n) => n.id === page)?.label || 'Ajustes'
                )}
              </h1>
              <p>{pageCopy[page].title}</p>
            </div>
            <div className="heading-actions">
              {page !== 'settings' && page !== 'goals' && (
                <div className="month-picker">
                  <button
                    className="icon-button"
                    aria-label="Mes anterior"
                    disabled={month <= '2000-01'}
                    onClick={() => setMonth(shiftMonth(month, -1))}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <label>
                    <CalendarDays size={16} />
                    <span>{monthLabel(month)}</span>
                    <input
                      type="month"
                      aria-label="Seleccionar mes"
                      value={month}
                      min="2000-01"
                      max="2100-12"
                      onChange={(e) => {
                        if (/^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(e.target.value))
                          setMonth(e.target.value);
                      }}
                    />
                  </label>
                  <button
                    className="icon-button"
                    aria-label="Mes siguiente"
                    disabled={month >= '2100-12'}
                    onClick={() => setMonth(shiftMonth(month, 1))}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
              {page !== 'settings' && (
                <button
                  className="button primary"
                  onClick={() =>
                    setDialog(
                      page === 'recurring'
                        ? { type: 'recurring' }
                        : page === 'goals'
                          ? { type: 'goal' }
                          : { type: 'transaction' },
                    )
                  }
                >
                  <Plus size={18} />
                  {page === 'recurring'
                    ? 'Nuevo gasto fijo'
                    : page === 'goals'
                      ? 'Nueva meta'
                      : 'Nuevo movimiento'}
                </button>
              )}
            </div>
          </section>

          {page === 'dashboard' && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="eyebrow">
                    <Sparkles size={14} /> TU TRANQUILIDAD TAMBIÉN ES UNA META
                  </span>
                  <h2>
                    Cuida tus finanzas.
                    <br />
                    <span>Haz espacio para tus sueños.</span>
                  </h2>
                  <p>Sin prisas, sin culpas. Un pequeño paso cada día.</p>
                  <button className="text-button" onClick={() => setDialog({ type: 'gift' })}>
                    Un mensajito para ti <Heart size={15} />
                  </button>
                </div>
                <div className="banner-art">
                  <span className="floating-sparkle sparkle-a">✦</span>
                  <span className="floating-sparkle sparkle-b">✧</span>
                  <div className="art-circle" />
                  <Michi />
                  <span className="cat-caption">tus compañeros de aventuras</span>
                </div>
              </section>
              <section className="stats-grid" aria-label="Resumen del mes">
                <Stat
                  label="Mi balance del mes"
                  value={format(summary.balance)}
                  icon={<Wallet size={20} />}
                  detail={
                    summary.balance < 0
                      ? 'Tus gastos superan tus ingresos'
                      : 'Ingresos menos gastos de este mes'
                  }
                  featured
                />
                <Stat
                  label="Ingresos"
                  value={format(summary.income)}
                  icon={<ArrowDownLeft size={20} />}
                  detail={`${transactions.filter((t) => t.kind === 'income').length} ingresos registrados`}
                  tone="green"
                />
                <Stat
                  label="Gastos del mes"
                  value={format(summary.expenses)}
                  icon={<ArrowUpRight size={20} />}
                  detail={`${transactions.filter((t) => t.kind !== 'income').length} gastos registrados`}
                  tone="peach"
                />
                <Stat
                  label="Gastos hormiga"
                  value={format(summary.ant)}
                  icon={<Coffee size={20} />}
                  detail="Pequeñitos, pero también cuentan"
                  tone="pink"
                />
              </section>
              {!active.transactions.length && !demo && (
                <div className="first-step">
                  <div>
                    <span className="step-icon">
                      <PawPrint size={21} />
                    </span>
                    <div>
                      <strong>Tu primer paso empieza aquí</strong>
                      <p>Añade tus ingresos y descubre cuánto puedes destinar a tus planes.</p>
                    </div>
                  </div>
                  <div className="first-step-actions">
                    <button className="text-button" onClick={startDemo}>
                      Ver un ejemplo
                    </button>
                    <button
                      className="button secondary small"
                      onClick={() => setDialog({ type: 'transaction', kind: 'income' })}
                    >
                      <Plus size={16} />
                      Añadir mi ingreso
                    </button>
                  </div>
                </div>
              )}
              <section className="charts-grid">
                <div className="panel flow-panel">
                  <PanelHeading
                    title="Así va tu mes"
                    subtitle="Ingresos y gastos acumulados"
                    right={<span className="subtle-pill">Día a día</span>}
                  />
                  <div className="chart-legend">
                    <span>
                      <i style={{ background: '#8b75d2' }} />
                      Ingresos
                    </span>
                    <span>
                      <i style={{ background: '#e9b48e' }} />
                      Gastos
                    </span>
                  </div>
                  {transactions.length ? (
                    <div
                      className="flow-chart"
                      role="img"
                      aria-label={`Evolución acumulada: ingresos ${format(summary.income)}, gastos ${format(summary.expenses)}`}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={dailyFlow(transactions, month)}
                          margin={{ top: 15, right: 10, left: -12, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#a18cdc" stopOpacity={0.21} />
                              <stop offset="100%" stopColor="#a18cdc" stopOpacity={0.01} />
                            </linearGradient>
                            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#e9b48e" stopOpacity={0.18} />
                              <stop offset="100%" stopColor="#e9b48e" stopOpacity={0.01} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid vertical={false} stroke="#f0edf5" strokeDasharray="4 5" />
                          <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#92909f', fontSize: 12 }}
                            minTickGap={35}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#92909f', fontSize: 12 }}
                            tickFormatter={(v) =>
                              Number(v) >= 1000 ? `${Number(v) / 1000}k` : String(v)
                            }
                          />
                          <Tooltip
                            formatter={(value) => format(Math.round(Number(value) * 100))}
                            labelFormatter={(label) => `Día ${label}`}
                            contentStyle={{
                              borderRadius: 12,
                              border: '1px solid #eee9f3',
                              fontSize: 14,
                            }}
                          />
                          <Area
                            isAnimationActive={false}
                            type="monotone"
                            dataKey="Ingresos"
                            stroke="#8b75d2"
                            strokeWidth={2.5}
                            fill="url(#incomeGradient)"
                          />
                          <Area
                            isAnimationActive={false}
                            type="monotone"
                            dataKey="Gastos"
                            stroke="#e9b48e"
                            strokeWidth={2.5}
                            fill="url(#expenseGradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <Empty
                      title="Cada historia empieza con un paso"
                      text="Tus ingresos y gastos dibujarán aquí el camino de tu mes."
                    />
                  )}
                  <div className="chart-footer">
                    <span>
                      <span className="legend-dot" /> Tu mes, con más perspectiva
                    </span>
                    <span>
                      {summary.income
                        ? `${summary.savingsRate}% de tus ingresos disponible`
                        : 'Todo listo para empezar'}
                    </span>
                  </div>
                </div>
                <div className="panel distribution-panel">
                  <PanelHeading title="¿A dónde se va?" subtitle="Tus gastos por categoría" />
                  {summary.expenses > 0 ? (
                    <>
                      <div className="donut-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              isAnimationActive={false}
                              data={spending.filter((c) => c.value > 0)}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={65}
                              outerRadius={84}
                              paddingAngle={4}
                              stroke="none"
                              cornerRadius={4}
                            >
                              {spending
                                .filter((c) => c.value > 0)
                                .map((c) => (
                                  <Cell key={c.id} fill={c.color} />
                                ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) => format(Number(value))}
                              contentStyle={{ borderRadius: 12, fontSize: 14 }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="donut-label">
                          <span>Total de gastos</span>
                          <strong>{format(summary.expenses)}</strong>
                        </div>
                      </div>
                      <div className="category-legend">
                        {spending
                          .filter((c) => c.value > 0)
                          .sort((a, b) => b.value - a.value)
                          .map((c) => (
                            <div key={c.id}>
                              <span>
                                <i style={{ background: c.color }} />
                                {c.name}
                              </span>
                              <strong>{Math.round((c.value / summary.expenses) * 100)}%</strong>
                            </div>
                          ))}
                      </div>
                    </>
                  ) : (
                    <div className="donut-empty">
                      <div className="empty-ring">
                        <PawPrint size={30} />
                      </div>
                      <p>Tu mapa de gastos aparecerá aquí.</p>
                    </div>
                  )}
                </div>
              </section>
              <section className="dashboard-bottom">
                <div className="panel recent-panel">
                  <PanelHeading
                    title="Tus últimos movimientos"
                    subtitle="Los pequeños detalles de tu día a día"
                    right={
                      <button className="text-button" onClick={() => navigate('transactions')}>
                        Ver todos <ChevronRight size={15} />
                      </button>
                    }
                  />
                  {transactions.length ? (
                    table(
                      [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
                      true,
                    )
                  ) : (
                    <Empty
                      title="Un lienzo en blanco"
                      text="Registra tu primer movimiento y empieza a conocerte un poquito más."
                      action="Añadir movimiento"
                      onAction={() => setDialog({ type: 'transaction' })}
                    />
                  )}
                </div>
                <div className="right-stack">
                  <div className="panel mini-goals">
                    <PanelHeading
                      title="Sueños en camino"
                      right={
                        <button
                          className="icon-button"
                          aria-label="Ver mis metas"
                          onClick={() => navigate('goals')}
                        >
                          <ChevronRight size={18} />
                        </button>
                      }
                    />
                    {active.goals.length ? (
                      active.goals.slice(0, 2).map((g) => goalCard(g, true))
                    ) : (
                      <div className="mini-goal-empty">
                        <span>🌱</span>
                        <p>
                          Ese sueño que tienes merece
                          <br />
                          su propio plan.
                        </p>
                        <button className="text-button" onClick={() => setDialog({ type: 'goal' })}>
                          Crear mi primera meta <Plus size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="michi-tip">
                    <span className="tip-icon">
                      <Cat size={23} />
                    </span>
                    <div>
                      <span>EL CONSEJITO DE MICHI</span>
                      <p>
                        {summary.ant > 0
                          ? `Tus gustitos suman ${format(summary.ant)} este mes. Conocerlos te ayuda a elegir cuáles disfrutas más.`
                          : 'No necesitas hacerlo perfecto. Registrar un gasto hoy ya es cuidar de tu yo de mañana.'}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {page === 'transactions' && (
            <>
              <div className="section-stats">
                <span>
                  Ingresos <strong className="positive">{format(summary.income)}</strong>
                </span>
                <span>
                  Gastos <strong>{format(summary.expenses)}</strong>
                </span>
                <span>
                  Balance <strong>{format(summary.balance)}</strong>
                </span>
                <button
                  className="button secondary small"
                  disabled={!filtered.length}
                  onClick={() => {
                    download(
                      toCSV(filtered, active.currency),
                      `michi-movimientos-${month}.csv`,
                      'text/csv;charset=utf-8',
                    );
                    notify('Movimientos filtrados exportados.');
                  }}
                >
                  <Download size={16} />
                  Exportar CSV
                </button>
              </div>
              <section className="panel">
                <div className="filters">
                  <label className="search-field">
                    <Search size={18} />
                    <input
                      aria-label="Buscar movimientos"
                      placeholder="Buscar un movimiento…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Filtrar por tipo"
                    value={kindFilter}
                    onChange={(e) => setKindFilter(e.target.value)}
                  >
                    <option value="all">Todos los tipos</option>
                    {Object.entries(KIND_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filtrar por categoría"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="all">Todas las categorías</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Ordenar movimientos"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="newest">Más recientes</option>
                    <option value="oldest">Más antiguos</option>
                    <option value="amount">Mayor monto</option>
                  </select>
                </div>
                {filtered.length ? (
                  table(filtered.slice((pageNumber - 1) * 10, pageNumber * 10))
                ) : (
                  <Empty
                    title={
                      transactions.length
                        ? 'No encontramos coincidencias'
                        : 'Tu mes está por escribirse'
                    }
                    text={
                      transactions.length
                        ? 'Prueba con otro nombre o cambia los filtros.'
                        : 'Añade ingresos, gastos fijos o esos pequeños gustitos del día.'
                    }
                    action={transactions.length ? 'Limpiar filtros' : 'Registrar movimiento'}
                    onAction={() =>
                      transactions.length
                        ? (setSearch(''), setKindFilter('all'), setCategoryFilter('all'))
                        : setDialog({ type: 'transaction' })
                    }
                  />
                )}
                <div className="pagination">
                  <span>
                    {filtered.length} movimientos · {monthLabel(month)}
                  </span>
                  <div>
                    <button
                      className="icon-button"
                      aria-label="Página anterior"
                      disabled={pageNumber <= 1}
                      onClick={() => setPageNumber((n) => n - 1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span>
                      {pageNumber} de {pages}
                    </span>
                    <button
                      className="icon-button"
                      aria-label="Página siguiente"
                      disabled={pageNumber >= pages}
                      onClick={() => setPageNumber((n) => n + 1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </section>
              <div className="soft-note">
                <Coffee size={19} />
                <p>
                  ¿Un café, un delivery, un antojo? Usa el tipo <strong>Gasto hormiga</strong> para
                  descubrir cuánto suman esos pequeños gastos.
                </p>
              </div>
            </>
          )}

          {page === 'recurring' && (
            <>
              <div className="stats-grid three">
                <Stat
                  label="Compromisos mensuales"
                  value={format(active.recurring.reduce((s, r) => s + r.amount, 0))}
                  icon={<Repeat2 size={20} />}
                  detail={`${active.recurring.length} gastos fijos configurados`}
                />
                <Stat
                  label="Pagos registrados"
                  value={String(active.recurring.length - pending.length)}
                  icon={<CheckCheck size={20} />}
                  detail={`de ${active.recurring.length} compromisos este mes`}
                  tone="green"
                />
                <Stat
                  label="Pendiente de pagar"
                  value={format(pending.reduce((s, r) => s + r.amount, 0))}
                  icon={<CalendarDays size={20} />}
                  detail={`${pending.length} compromisos pendientes`}
                  tone="peach"
                />
              </div>
              <div className="soft-note">
                <CircleHelp size={19} />
                <p>
                  Solo <strong>Registrar pago</strong> añade el gasto a tus movimientos. Cada
                  compromiso admite un pago por mes. Puedes corregirlo o eliminarlo desde
                  Movimientos.
                </p>
              </div>
              {active.recurring.length ? (
                <div className="recurring-grid">
                  {[...active.recurring]
                    .sort((a, b) => a.day - b.day)
                    .map((r) => {
                      const paid = isPaid(active, r.id, month);
                      const overdue = !paid && dueDate(month, r.day) < today();
                      return (
                        <div className="panel recurring-card" key={r.id}>
                          <div className="card-top">
                            <CategoryIcon category={r.category} />
                            <span
                              className={`status-pill ${paid ? 'paid' : overdue ? 'overdue' : ''}`}
                            >
                              {paid ? (
                                <>
                                  <Check size={13} />
                                  Pagado
                                </>
                              ) : overdue ? (
                                'Fecha pasada'
                              ) : (
                                'Pendiente'
                              )}
                            </span>
                            <div className="row-actions">
                              <button
                                className="icon-button"
                                aria-label={`Editar gasto fijo ${r.name}`}
                                onClick={() => setDialog({ type: 'recurring', recurring: r })}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                className="icon-button danger-hover"
                                aria-label={`Eliminar gasto fijo ${r.name}`}
                                onClick={() =>
                                  setDialog({
                                    type: 'confirm',
                                    title: '¿Quitar este gasto fijo?',
                                    text: `«${r.name}» dejará de aparecer cada mes. Los pagos que ya registraste se conservarán en Movimientos.`,
                                    action: () =>
                                      update(
                                        {
                                          ...active,
                                          recurring: active.recurring.filter(
                                            (row) => row.id !== r.id,
                                          ),
                                        },
                                        'Gasto fijo eliminado.',
                                      ),
                                  })
                                }
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                          <h3>{r.name}</h3>
                          <span className="recurring-category">
                            {CATEGORIES.find((c) => c.id === r.category)?.name}
                          </span>
                          <strong className="recurring-amount">
                            {format(r.amount)}
                            <span> / mes</span>
                          </strong>
                          <div className="recurring-footer">
                            <span>
                              <CalendarDays size={15} />
                              {shortDate(dueDate(month, r.day))}
                            </span>
                            <button
                              className={`button small ${paid ? 'paid-button' : 'secondary'}`}
                              disabled={paid}
                              onClick={() => {
                                const paidData = payRecurring(active, r, month);
                                setDialog({
                                  type: 'confirm',
                                  title: 'Registrar este pago',
                                  text: `Añadiremos ${format(r.amount)} de «${r.name}» a tus gastos de ${monthLabel(month)}. Fecha: ${shortDate(today().startsWith(month) ? today() : dueDate(month, r.day))}.`,
                                  label: 'Registrar pago',
                                  action: () =>
                                    update(paidData, 'Pago registrado. Un pendiente menos.'),
                                });
                              }}
                            >
                              {paid ? (
                                <>
                                  <Check size={15} />
                                  Listo este mes
                                </>
                              ) : (
                                'Registrar pago'
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <section className="panel">
                  <Empty
                    title="Un pendiente menos en tu cabeza"
                    text="Añade luz, agua, internet, alquiler o cualquier gasto que se repita cada mes."
                    action="Añadir mi primer gasto fijo"
                    onAction={() => setDialog({ type: 'recurring' })}
                  />
                </section>
              )}
            </>
          )}

          {page === 'budgets' && (
            <>
              <div className="budget-overview panel">
                <div>
                  <span className="eyebrow">TU PLAN MENSUAL</span>
                  <h2>{format(totalBudget)}</h2>
                  <p>Distribuido entre {Object.keys(active.budgets).length} categorías</p>
                </div>
                <div className="budget-overview-progress">
                  <div>
                    <span>Gastado en categorías con presupuesto</span>
                    <strong>{format(budgetSpent)}</strong>
                  </div>
                  <Progress
                    value={totalBudget ? (budgetSpent / totalBudget) * 100 : 0}
                    color={budgetSpent > totalBudget ? '#cf7888' : undefined}
                  />
                  <p>
                    {totalBudget
                      ? budgetSpent > totalBudget
                        ? `Has superado tu plan en ${format(budgetSpent - totalBudget)}. Puedes ajustar lo que necesites.`
                        : `Te quedan ${format(totalBudget - budgetSpent)} dentro de tu plan.`
                      : 'Define un monto en las categorías que quieras cuidar.'}
                  </p>
                </div>
              </div>
              <div className="soft-note">
                <Sparkles size={19} />
                <p>
                  Estos límites se repiten cada mes. El avance usa tus gastos reales del mes
                  seleccionado, incluidos los gastos hormiga.
                </p>
              </div>
              <div className="budget-grid">
                {spending.map((c) => {
                  const limit = active.budgets[c.id] || 0;
                  const percent = limit ? Math.round((c.value / limit) * 100) : 0;
                  return (
                    <div className="panel budget-card" key={c.id}>
                      <div className="card-top">
                        <CategoryIcon category={c.id} />
                        <h3>{c.name}</h3>
                        <button
                          className="icon-button"
                          aria-label={`Editar presupuesto ${c.name}`}
                          onClick={() => setDialog({ type: 'budget', category: c.id })}
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                      <div className="budget-numbers">
                        <strong>{format(c.value)}</strong>
                        <span>{limit ? `de ${format(limit)}` : 'Sin límite definido'}</span>
                      </div>
                      <Progress value={percent} color={percent > 100 ? '#cf7888' : c.color} />
                      <div className={`budget-status ${percent > 100 ? 'negative' : ''}`}>
                        <span>
                          {limit
                            ? percent > 100
                              ? `Superado por ${format(c.value - limit)}`
                              : `${format(limit - c.value)} disponibles`
                            : 'Un plan a tu medida'}
                        </span>
                        {limit ? (
                          <strong>{percent}%</strong>
                        ) : (
                          <button
                            className="text-button"
                            onClick={() => setDialog({ type: 'budget', category: c.id })}
                          >
                            Definir límite
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {page === 'goals' && (
            <>
              <div className="goal-hero">
                <div>
                  <span className="eyebrow">
                    <Heart size={14} /> CADA SUEÑO IMPORTA
                  </span>
                  <h2>
                    No es solo ahorrar.
                    <br />
                    <span>Es acercarte a lo que te hace feliz.</span>
                  </h2>
                  <p>
                    {active.goals.length
                      ? `Ya has apartado ${format(active.goals.reduce((s, g) => s + g.saved, 0))} para tus sueños.`
                      : 'Un viaje, tu tranquilidad o un gustito especial. Tú eliges.'}
                  </p>
                </div>
                <Michi variant="gift" />
              </div>
              {active.goals.length ? (
                <div className="goals-grid">{active.goals.map((g) => goalCard(g))}</div>
              ) : (
                <div className="panel">
                  <Empty
                    title="¿Qué te gustaría hacer realidad?"
                    text="Ponle nombre a tu sueño y empieza con lo que puedas. Todo suma."
                    action="Crear mi primera meta"
                    onAction={() => setDialog({ type: 'goal' })}
                  />
                </div>
              )}
              <div className="soft-note">
                <PiggyBank size={19} />
                <p>
                  Las metas registran dinero que ya apartaste. No modifican el balance de tus
                  ingresos y gastos. Puedes ajustar el ahorro acumulado al editar una meta.
                </p>
              </div>
            </>
          )}

          {page === 'settings' && (
            <div className="settings-grid">
              <section className="panel settings-panel">
                <PanelHeading title="A tu manera" subtitle="Los detalles de tu rincón" />
                <div className="profile-card">
                  <span className="avatar large">S</span>
                  <div>
                    <h3>Sandra Benavides</h3>
                    <p>Un nuevo año. Un montón de posibilidades. 💜</p>
                  </div>
                </div>
                <label className="settings-currency">
                  Moneda de tus registros
                  <select
                    value={active.currency}
                    onChange={(e) => {
                      const currency = e.target.value as Currency;
                      setDialog({
                        type: 'confirm',
                        title: 'Cambiar la moneda',
                        text: 'Esto cambia el símbolo de todos tus registros, incluidos los anteriores. No convierte los montos con un tipo de cambio.',
                        label: 'Cambiar moneda',
                        action: () => update({ ...active, currency }, 'Moneda actualizada.'),
                      });
                    }}
                  >
                    <option value="PEN">Soles peruanos (S/)</option>
                    <option value="COP">Pesos colombianos (COP)</option>
                    <option value="USD">Dólares (US$)</option>
                  </select>
                </label>
                <div className="settings-info">
                  <ShieldCheck size={22} />
                  <div>
                    <h3>{session ? 'Tus datos te acompañan' : 'Tus datos viven aquí'}</h3>
                    <p>
                      {session
                        ? `Estás usando ${session.user.email || 'tu cuenta de Google'}. Entra con esta misma cuenta desde tu laptop, celular o tablet. Tus registros se guardan en la nube y se actualizan al volver a la página y cada 15 segundos mientras la usas. Necesitas internet para guardar.`
                        : 'Se guardan en este navegador y dispositivo. No se envían a GitHub ni se sincronizan entre equipos. Si borras los datos del navegador, también se borrarán tus registros.'}
                    </p>
                  </div>
                </div>
                <div className="settings-info">
                  <Cat size={22} />
                  <div>
                    <h3>Una entrada hecha para ti</h3>
                    <p>
                      {session
                        ? 'Google comprueba tu identidad. Tus registros solo están disponibles para tu cuenta. Cerrar sesión en este equipo no cierra la sesión de tus otros dispositivos.'
                        : 'El acceso con nombre y cumpleaños es una bienvenida personalizada. No cifra tus datos ni sustituye una cuenta privada. Úsalo en un dispositivo de confianza.'}
                    </p>
                  </div>
                </div>
              </section>
              <div className="settings-stack">
                {session &&
                  !demo &&
                  (initial.data.transactions.length > 0 ||
                    initial.data.recurring.length > 0 ||
                    initial.data.goals.length > 0 ||
                    Object.keys(initial.data.budgets).length > 0) && (
                    <section className="panel settings-panel">
                      <PanelHeading
                        title="Tus registros de antes"
                        subtitle="Encontramos datos guardados solo en este navegador"
                      />
                      <p className="migration-copy">
                        Puedes llevarlos a tu cuenta de Google para verlos también en tus otros
                        dispositivos. Esta acción reemplaza los datos actuales de tu cuenta;
                        descarga primero una copia si deseas conservarlos.
                      </p>
                      <button
                        className="button secondary"
                        onClick={() =>
                          setDialog({
                            type: 'confirm',
                            title: 'Llevar mis datos a la nube',
                            text: `Copiaremos ${initial.data.transactions.length} movimientos, ${initial.data.recurring.length} gastos fijos, tus presupuestos y ${initial.data.goals.length} metas a ${session.user.email || 'tu cuenta'}. Reemplazarán los datos actuales de esa cuenta en todos tus dispositivos. La copia original de este navegador se conservará.`,
                            label: 'Copiar a mi cuenta',
                            action: () =>
                              update(
                                initial.data,
                                'Tus datos ya están guardados en tu cuenta.',
                                true,
                              ),
                          })
                        }
                      >
                        <Upload size={17} />
                        Copiar a mi cuenta
                      </button>
                    </section>
                  )}
                <section className="panel settings-panel">
                  <PanelHeading
                    title="Cuida tus pequeños avances"
                    subtitle="Una copia hoy, tranquilidad mañana"
                  />
                  <div className="backup-card">
                    <span>
                      <FileJson size={28} />
                    </span>
                    <div>
                      <h3>Copia de seguridad</h3>
                      <p>Incluye movimientos, gastos fijos, presupuestos y metas.</p>
                    </div>
                  </div>
                  <div className="backup-actions">
                    <button className="button primary" onClick={backup}>
                      <Download size={17} />
                      Descargar copia
                    </button>
                    <button className="button secondary" onClick={() => uploadRef.current?.click()}>
                      <Upload size={17} />
                      Restaurar copia
                    </button>
                    <input
                      className="sr-only"
                      type="file"
                      ref={uploadRef}
                      accept=".json,application/json"
                      aria-label="Seleccionar copia de seguridad JSON"
                      onChange={(e) => void importFile(e.target.files?.[0])}
                    />
                  </div>
                  {storageError && !session && (
                    <button
                      className="button secondary recovery-button"
                      onClick={() => {
                        try {
                          const raw = localStorage.getItem(STORAGE_KEY);
                          if (raw) download(raw, `michi-recuperacion-${today()}.json`);
                          else notify('No hay un archivo guardado para recuperar.');
                        } catch {
                          notify('El navegador no permite acceder al archivo guardado.');
                        }
                      }}
                    >
                      Descargar archivo de recuperación
                    </button>
                  )}
                </section>
                <section className="panel settings-panel">
                  <PanelHeading
                    title="Explora a tu ritmo"
                    subtitle="Prueba todo sin tocar tus registros"
                  />
                  <button className="button secondary" onClick={startDemo}>
                    <Sparkles size={17} />
                    Abrir modo de ejemplo
                  </button>
                </section>
                <section className="panel settings-panel reset-panel">
                  <h3>Empezar desde cero</h3>
                  <p>
                    Elimina los datos{' '}
                    {demo
                      ? 'del ejemplo'
                      : session
                        ? 'de tu cuenta en todos tus dispositivos'
                        : 'de este navegador'}
                    . Descarga una copia antes de continuar.
                  </p>
                  <button
                    className="text-button danger"
                    onClick={() =>
                      setDialog({
                        type: 'confirm',
                        title: '¿Empezar desde cero?',
                        text: `Se borrarán todos los movimientos, gastos fijos, presupuestos y metas ${session && !demo ? 'de tu cuenta en todos tus dispositivos' : 'de este espacio'}. No podrás deshacerlo sin una copia de seguridad.`,
                        label: 'Eliminar todos los datos',
                        action: () =>
                          update(emptyData(), 'Tu espacio está listo para empezar de nuevo.', true),
                      })
                    }
                  >
                    <Trash2 size={15} />
                    Eliminar mis datos
                  </button>
                </section>
              </div>
              <div className="made-with-love">
                <Heart size={17} />
                <p>
                  Hecho para ti, Sandra. Con cariño, Kevin.
                  <br />
                  <span>Que este sea el comienzo de muchas cosas bonitas. · 27.11</span>
                </p>
                <button className="text-button" onClick={() => setDialog({ type: 'gift' })}>
                  Leer mi dedicatoria
                </button>
              </div>
            </div>
          )}

          <footer className="app-footer">
            <span>
              Un pasito a la vez. <PawPrint size={12} />
            </span>
            <span>
              Hecho para Sandra, con cariño <Heart size={12} />
            </span>
            <LegalLinks />
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          <span>{toast}</span>
          <button className="icon-button" aria-label="Cerrar aviso" onClick={() => setToast('')}>
            <X size={16} />
          </button>
        </div>
      )}
      {dialog && (
        <Modal
          busy={Boolean(session && cloud.saving && !demo)}
          key={dialog.type}
          title={
            dialog.type === 'transaction'
              ? dialog.transaction
                ? 'Editar movimiento'
                : 'Un nuevo movimiento'
              : dialog.type === 'recurring'
                ? dialog.recurring
                  ? 'Editar gasto fijo'
                  : 'Un gasto de cada mes'
                : dialog.type === 'goal'
                  ? dialog.goal
                    ? 'Ajusta tu sueño'
                    : 'Un sueño con nombre propio'
                  : dialog.type === 'contribution'
                    ? 'Un poquito más cerca'
                    : dialog.type === 'budget'
                      ? 'Un plan para esta categoría'
                      : dialog.type === 'confirm'
                        ? dialog.title
                        : dialog.type === 'gift'
                          ? 'Para ti, Sandra ♡'
                          : 'Tu espacio, paso a paso'
          }
          subtitle={
            dialog.type === 'transaction'
              ? `Los pequeños pasos también cuentan. Montos en ${active.currency}.`
              : undefined
          }
          onClose={() => setDialog(null)}
        >
          {dialog.type === 'transaction' && (
            <TransactionForm
              transaction={dialog.transaction}
              initialKind={dialog.kind}
              month={month}
              onClose={() => setDialog(null)}
              onSave={saveTransaction}
            />
          )}
          {dialog.type === 'recurring' && (
            <RecurringForm
              recurring={dialog.recurring}
              onClose={() => setDialog(null)}
              onSave={(recurring) =>
                update(
                  {
                    ...active,
                    recurring: active.recurring.some((r) => r.id === recurring.id)
                      ? active.recurring.map((r) => (r.id === recurring.id ? recurring : r))
                      : [...active.recurring, recurring],
                  },
                  'Gasto fijo guardado. Los pagos anteriores conservan su monto.',
                )
              }
            />
          )}
          {dialog.type === 'goal' && (
            <GoalForm
              goal={dialog.goal}
              onClose={() => setDialog(null)}
              onSave={(goal) =>
                update(
                  {
                    ...active,
                    goals: active.goals.some((g) => g.id === goal.id)
                      ? active.goals.map((g) => (g.id === goal.id ? goal : g))
                      : [...active.goals, goal],
                  },
                  'Tu sueño ya tiene un plan.',
                )
              }
            />
          )}
          {dialog.type === 'contribution' && (
            <MoneyForm
              label={`Añadir a «${dialog.goal.name}»`}
              button="Guardar ahorro"
              onClose={() => setDialog(null)}
              onSave={(amount) => {
                if (amount + dialog.goal.saved > 99999999999) return false;
                update(
                  {
                    ...active,
                    goals: active.goals.map((g) =>
                      g.id === dialog.goal.id
                        ? { ...dialog.goal, saved: dialog.goal.saved + amount }
                        : g,
                    ),
                  },
                  '¡Un pasito más cerca de tu sueño!',
                );
                return true;
              }}
            >
              <p className="inline-tip">
                Registra dinero que ya apartaste. Este aporte no crea un gasto en tus movimientos.
              </p>
            </MoneyForm>
          )}
          {dialog.type === 'budget' && (
            <MoneyForm
              label={CATEGORIES.find((c) => c.id === dialog.category)!.name}
              value={active.budgets[dialog.category]}
              button="Guardar presupuesto"
              onClose={() => setDialog(null)}
              onSave={(amount) => {
                update(
                  { ...active, budgets: { ...active.budgets, [dialog.category]: amount } },
                  'Presupuesto actualizado para todos los meses.',
                );
                return true;
              }}
            >
              <p className="inline-tip">
                Este límite se repite cada mes. Puedes ajustarlo cuando lo necesites.
              </p>
              {active.budgets[dialog.category] && (
                <button
                  className="text-button danger"
                  type="button"
                  onClick={() => {
                    const budgets = { ...active.budgets };
                    delete budgets[dialog.category];
                    update({ ...active, budgets }, 'Límite eliminado. Tus gastos se conservan.');
                  }}
                >
                  Quitar límite
                </button>
              )}
            </MoneyForm>
          )}
          {dialog.type === 'confirm' && (
            <>
              <p className="confirm-text">{dialog.text}</p>
              <div className="form-actions">
                <button className="button secondary" onClick={() => setDialog(null)}>
                  Cancelar
                </button>
                <button
                  className={`button ${dialog.label && !dialog.label.includes('Eliminar') ? 'primary' : 'danger-button'}`}
                  onClick={dialog.action}
                >
                  {dialog.label || 'Eliminar'}
                </button>
              </div>
            </>
          )}
          {dialog.type === 'gift' && (
            <div className="gift-message">
              <Michi variant="gift" />
              <span className="eyebrow">FELIZ CUMPLEAÑOS · 27 DE NOVIEMBRE</span>
              <h3>
                Por todos los sueños
                <br />
                que todavía te esperan.
              </h3>
              <p>
                Sandra, este pequeño rincón es un regalo para acompañarte en tus planes, en tus
                nuevos comienzos y en esas cosas bonitas que quieres construir.
              </p>
              <p>
                Ojalá te ayude a vivir con un poquito más de tranquilidad, a celebrar cada logro y a
                recordar que los pasos pequeños también te llevan lejos.
              </p>
              <p>
                Que nunca te falten motivos para sonreír,
                <br />
                buenas amistades y un michi cerca. 💜
              </p>
              <span className="signature">Con cariño, tu amigo Kevin.</span>
              <button className="button primary" onClick={() => setDialog(null)}>
                A seguir soñando <Sparkles size={17} />
              </button>
            </div>
          )}
          {dialog.type === 'help' && (
            <div className="help-content">
              {[
                [
                  TrendingUp,
                  'Empieza por lo que recibes',
                  'Registra tu sueldo y otros ingresos en Nuevo movimiento. El balance se calcula con los movimientos del mes elegido.',
                ],
                [
                  Repeat2,
                  'Organiza lo de cada mes',
                  'Crea tus gastos fijos y marca Registrar pago cuando los pagues. Configurarlos no descuenta dinero automáticamente.',
                ],
                [
                  Coffee,
                  'Dale espacio a los gustitos',
                  'Usa Gasto hormiga para cafés, snacks y pequeños antojos. El gráfico los agrupa según su categoría.',
                ],
                [
                  Target,
                  'Haz un plan para tus sueños',
                  'Define presupuestos mensuales y registra en tus metas el dinero que ya apartaste. Las metas no modifican tu balance.',
                ],
                [
                  Download,
                  'Guarda tus avances',
                  session
                    ? 'Tus cambios se guardan en tu cuenta. Usa la misma cuenta de Google desde cualquier dispositivo. También puedes descargar una copia en Ajustes.'
                    : 'Descarga una copia en Ajustes. Podrás restaurarla en otro navegador o dispositivo. En modo local los datos no se sincronizan automáticamente.',
                ],
              ].map(([Icon, title, description], i) => {
                const HelpIcon = Icon as typeof TrendingUp;
                return (
                  <div className="help-item" key={i}>
                    <span>
                      <HelpIcon size={22} />
                    </span>
                    <div>
                      <h3>{title as string}</h3>
                      <p>{description as string}</p>
                    </div>
                  </div>
                );
              })}
              <button className="button secondary" onClick={startDemo}>
                <Sparkles size={16} />
                Explorar con un ejemplo
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  detail,
  featured = false,
  tone = '',
}: {
  label: string;
  value: string;
  icon: ReactNode;
  detail: string;
  featured?: boolean;
  tone?: string;
}) {
  return (
    <div className={`stat-card ${featured ? 'featured' : ''}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <strong>{value}</strong>
      <p>
        {featured && <span className="small-light-dot" />}
        {detail}
      </p>
    </div>
  );
}
function PanelHeading({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
function MoneyForm({
  label,
  button,
  value,
  children,
  onSave,
  onClose,
}: {
  label: string;
  button: string;
  value?: number;
  children?: ReactNode;
  onSave: (amount: number) => boolean;
  onClose: () => void;
}) {
  const [error, setError] = useState('');
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const amount = parseAmount(String(new FormData(e.currentTarget).get('amount')));
        if (!(amount > 0))
          return setError('Escribe un monto mayor que cero, con hasta 2 decimales.');
        if (!onSave(amount)) setError('El monto supera el límite permitido.');
      }}
    >
      <AmountInput label={label} value={value} />
      {children}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onClose}>
          Cancelar
        </button>
        <button className="button primary" type="submit">
          {button}
        </button>
      </div>
    </form>
  );
}
