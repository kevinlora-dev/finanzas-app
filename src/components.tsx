import { Michi } from './Michi';
export { Michi } from './Michi';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Cat,
  X,
  Plus,
  Coffee,
  House,
  Utensils,
  Bus,
  Heart,
  GraduationCap,
  PawPrint,
  Shapes,
  TrendingUp,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORIES,
  KIND_LABELS,
  inputAmount,
  parseAmount,
  today,
  uid,
  type Transaction,
  type Kind,
  type Recurring,
  type Goal,
  type Category,
} from './model';

export const categoryIcons = {
  hogar: House,
  comida: Utensils,
  transporte: Bus,
  gustitos: Coffee,
  salud: Heart,
  educacion: GraduationCap,
  mascotas: PawPrint,
  otros: Shapes,
};
export function CategoryIcon({
  category,
  income = false,
}: {
  category: Category;
  income?: boolean;
}) {
  const Icon = income ? TrendingUp : categoryIcons[category];
  return (
    <span className={`category-icon ${income ? 'income' : category}`}>
      <Icon size={19} strokeWidth={1.7} />
    </span>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-icon">
        <Cat size={27} strokeWidth={1.8} />
      </span>
      <div>
        michi<span>FINANZAS CON CARIÑO</span>
      </div>
    </div>
  );
}

export function Login({
  onLogin,
  cloud,
}: {
  onLogin: () => void;
  cloud?: { pending: boolean; error: string | null; onSignIn: () => Promise<void> };
}) {
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  return (
    <main className="login-page">
      <div className="login-story">
        <Brand />
        <div className="login-story-content">
          <span className="eyebrow">
            <Sparkles size={15} /> UN REGALO HECHO PARA TI
          </span>
          <h1>
            Pequeños pasos.
            <br />
            <span>Grandes sueños.</span>
          </h1>
          <p>
            Un espacio para cuidar de tus finanzas,
            <br className="desktop-br" /> de tus planes y de ti.
          </p>
          <div className="login-cat">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <span className="float-chip chip-one">
              <PawPrint size={16} /> A tu ritmo
            </span>
            <Michi variant="gift" />
            <span className="float-chip chip-two">
              <Heart size={16} /> Con mucho cariño
            </span>
          </div>
          <div className="story-note">
            Que nunca te falten sueños por cumplir
            <br />
            ni michis con quienes compartirlos.
          </div>
        </div>
        <span className="login-foot">
          HECHO CON CARIÑO POR KEVIN LORA <Heart size={12} />
        </span>
      </div>
      <div className="login-form-side">
        <div className="birthday-pill">
          27 de noviembre <span>·</span> Un día muy especial 🎂
        </div>
        <div className="login-form-wrap">
          <div className="small-cat">
            <Cat size={30} strokeWidth={1.6} />
          </div>
          <span className="eyebrow">TU NUEVO RINCONCITO</span>
          <h2>
            Hola, Sandra <span className="wave">✧</span>
          </h2>
          <p>
            Esto está pensado para ti. Para que tus sueños
            <br className="desktop-br" /> tengan un lugar donde empezar.
          </p>
          {cloud ? (
            <div className="google-login">
              <button
                className="button google-button"
                disabled={cloud.pending}
                onClick={() => void cloud.onSignIn()}
              >
                <GoogleIcon />
                {cloud.pending ? 'Abriendo Google…' : 'Continuar con Google'}
              </button>
              <p>
                Tu cuenta, tus finanzas.
                <br />
                En tu laptop, celular o tablet.
              </p>
              {cloud.error && (
                <p className="form-error" role="alert">
                  {cloud.error}
                </p>
              )}
              <span className="login-hint">
                <LockKeyhole size={14} /> Solo tu cuenta puede acceder a tus registros.
              </span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                if (
                  String(f.get('username')).trim().toLowerCase() === 'sandra' &&
                  f.get('password') === '2711'
                )
                  onLogin();
                else setError('Revisa tu nombre y tu clave. Pista: tu cumpleaños, en 4 números.');
              }}
            >
              <label>
                Tu nombre
                <input
                  name="username"
                  autoComplete="username"
                  placeholder="Escribe tu nombre"
                  required
                  maxLength={50}
                  onChange={() => setError('')}
                />
              </label>
              <label>
                Tu clave especial
                <div className="password-field">
                  <input
                    name="password"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Un día que vale la pena celebrar"
                    required
                    maxLength={30}
                    onChange={() => setError('')}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={show ? 'Ocultar clave' : 'Mostrar clave'}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button primary login-submit" type="submit">
                Entrar a mi espacio <PawPrint size={18} />
              </button>
              <span className="login-hint">
                <LockKeyhole size={13} /> Pista: tu día + tu mes de cumpleaños
              </span>
            </form>
          )}
          <div className="dedication">
            <span>PARA SANDRA BENAVIDES</span>
            <p>
              Por una nueva vuelta al sol llena de cosas bonitas.
              <br />
              Feliz cumpleaños, amiga. 💜
            </p>
            <span className="signature">— Kevin</span>
          </div>
        </div>
        <p className="local-note">
          {cloud
            ? 'Entra con la misma cuenta de Google en todos tus dispositivos.'
            : 'Modo local: tu información solo se guarda en este navegador.'}
          <br />
          Un rincón personal, sin conexión a tus cuentas bancarias.
          <br />
          Organiza tus ingresos, gastos, presupuestos y metas.
        </p>
        <LegalLinks />
      </div>
    </main>
  );
}

export function LegalLinks() {
  return (
    <nav className="legal-links" aria-label="Información de la aplicación">
      <a href="./privacy.html" target="_blank" rel="noopener noreferrer">
        Privacidad
      </a>
      <a href="./terms.html" target="_blank" rel="noopener noreferrer">
        Condiciones de uso
      </a>
    </nav>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-1.99 3.02v2.51h3.23c1.89-1.74 2.98-4.3 2.98-7.36Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.23-2.51c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.12H3.05v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.92a6 6 0 0 1 0-3.84V7.49H3.05a10 10 0 0 0 0 9.02l3.34-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.96c1.47 0 2.79.51 3.83 1.51L18.7 4.6A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.95 5.49l3.34 2.59C7.18 7.72 9.39 5.96 12 5.96Z"
      />
    </svg>
  );
}

export function Modal({
  title,
  subtitle,
  children,
  onClose,
  wide = false,
  busy = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>('input:not([type="file"])')?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'wide' : ''}`}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        if (busy) event.preventDefault();
        else onClose();
      }}
      onClick={(e) => {
        if (!busy && e.target === e.currentTarget) {
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-heading">
        <div>
          <h2 id="dialog-title">{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          disabled={busy}
          aria-label="Cerrar ventana"
        >
          <X size={21} />
        </button>
      </div>
      <div inert={busy} aria-busy={busy}>
        {children}
      </div>
      {busy && (
        <p className="cloud-save-note" role="status">
          Guardando en tu cuenta…
        </p>
      )}
    </dialog>
  );
}
export function Empty({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <PawPrint size={27} strokeWidth={1.5} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="button secondary" onClick={onAction}>
          <Plus size={16} />
          {action}
        </button>
      )}
    </div>
  );
}
export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(100, Math.max(0, Math.round(value)))}
      aria-label="Progreso"
    >
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}
export function CategorySelect({ value = 'otros' }: { value?: Category }) {
  return (
    <label>
      Categoría
      <select name="category" defaultValue={value}>
        {CATEGORIES.map((c) => (
          <option value={c.id} key={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function AmountInput({
  label = 'Monto',
  name = 'amount',
  value,
  allowZero = false,
}: {
  label?: string;
  name?: string;
  value?: number;
  allowZero?: boolean;
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type="text"
        inputMode="decimal"
        pattern={allowZero ? '[0-9]{1,9}([.,][0-9]{1,2})?' : '[0-9]{1,9}([.,][0-9]{1,2})?'}
        placeholder="0.00"
        defaultValue={value !== undefined ? inputAmount(value) : ''}
        required
        title="Escribe un monto con hasta 2 decimales, sin separadores de miles."
      />
    </label>
  );
}

export function TransactionForm({
  transaction,
  initialKind = 'variable',
  month,
  onSave,
  onClose,
}: {
  transaction?: Transaction;
  initialKind?: Kind;
  month: string;
  onSave: (t: Transaction) => void;
  onClose: () => void;
}) {
  const [draftId] = useState(() => transaction?.id || uid());
  const [kind, setKind] = useState<Kind>(transaction?.kind || initialKind);
  const [error, setError] = useState('');
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const amount = parseAmount(String(f.get('amount')));
        if (!(amount > 0))
          return setError('El monto debe ser mayor que cero y tener como máximo 2 decimales.');
        const name = String(f.get('name')).trim();
        if (!name) return setError('Dale un nombre a tu movimiento.');
        onSave({
          id: draftId,
          name,
          amount,
          date: String(f.get('date')),
          kind,
          category: String(f.get('category') || 'otros') as Category,
          note: String(f.get('note')).trim(),
          ...(transaction?.recurringId
            ? { recurringId: transaction.recurringId, recurringMonth: transaction.recurringMonth }
            : {}),
        });
      }}
    >
      <fieldset className="type-picker">
        <legend>Tipo de movimiento</legend>
        {(Object.keys(KIND_LABELS) as Kind[]).map((k) => (
          <button
            key={k}
            type="button"
            disabled={!!transaction?.recurringId && k !== 'fixed'}
            className={k === kind ? 'selected' : ''}
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
          >
            {KIND_LABELS[k]}
          </button>
        ))}
      </fieldset>
      <label>
        ¿Qué movimiento hiciste?
        <input
          name="name"
          placeholder={
            kind === 'income'
              ? 'Ej. Sueldo del mes'
              : kind === 'ant'
                ? 'Ej. Cafecito de la tarde'
                : 'Ej. Compras de la semana'
          }
          defaultValue={transaction?.name}
          maxLength={100}
          required
          autoFocus
        />
      </label>
      <div className="form-grid">
        <AmountInput value={transaction?.amount} />
        <label>
          Fecha
          <input
            name="date"
            type="date"
            defaultValue={
              transaction?.date || (today().startsWith(month) ? today() : `${month}-01`)
            }
            min={transaction?.recurringId ? `${transaction.recurringMonth}-01` : '2000-01-01'}
            max={
              transaction?.recurringId
                ? `${transaction.recurringMonth}-${new Date(Number(transaction.recurringMonth?.slice(0, 4)), Number(transaction.recurringMonth?.slice(5, 7)), 0).getDate()}`
                : '2100-12-31'
            }
            required
          />
        </label>
      </div>
      {kind !== 'income' && (
        <CategorySelect
          key={kind}
          value={transaction?.category || (kind === 'ant' ? 'gustitos' : 'otros')}
        />
      )}
      <label>
        Una nota <span className="optional">(opcional)</span>
        <textarea
          name="note"
          placeholder="Algo que quieras recordar…"
          defaultValue={transaction?.note}
          maxLength={500}
          rows={2}
        />
      </label>
      {kind === 'ant' && (
        <p className="inline-tip">
          <Coffee size={17} /> Los pequeños gastos también cuentan. Registrarlos es el primer paso.
        </p>
      )}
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
          {transaction ? 'Guardar cambios' : 'Guardar movimiento'}
        </button>
      </div>
    </form>
  );
}
export function RecurringForm({
  recurring,
  onSave,
  onClose,
}: {
  recurring?: Recurring;
  onSave: (r: Recurring) => void;
  onClose: () => void;
}) {
  const [draftId] = useState(() => recurring?.id || uid());
  const [error, setError] = useState('');
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const amount = parseAmount(String(f.get('amount')));
        const name = String(f.get('name')).trim();
        if (!(amount > 0) || !name) return setError('Escribe un nombre y un monto mayor que cero.');
        onSave({
          id: draftId,
          name,
          amount,
          day: Number(f.get('day')),
          category: f.get('category') as Category,
        });
      }}
    >
      <label>
        Nombre del gasto
        <input
          name="name"
          placeholder="Ej. Internet de casa"
          defaultValue={recurring?.name}
          maxLength={100}
          required
          autoFocus
        />
      </label>
      <div className="form-grid">
        <AmountInput value={recurring?.amount} />
        <label>
          Día de pago mensual
          <input
            name="day"
            type="number"
            min="1"
            max="31"
            step="1"
            defaultValue={recurring?.day || 1}
            required
          />
        </label>
      </div>
      <CategorySelect value={recurring?.category || 'hogar'} />
      <p className="inline-tip">
        Se repite cada mes. Solo se suma a tus gastos cuando marques «Registrar pago». Si el mes
        tiene menos días, vence el último día.
      </p>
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
          Guardar gasto fijo
        </button>
      </div>
    </form>
  );
}
export function GoalForm({
  goal,
  onSave,
  onClose,
}: {
  goal?: Goal;
  onSave: (g: Goal) => void;
  onClose: () => void;
}) {
  const [draftId] = useState(() => goal?.id || uid());
  const [emoji, setEmoji] = useState(goal?.emoji || '🌱');
  const [error, setError] = useState('');
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const target = parseAmount(String(f.get('target'))),
          saved = parseAmount(String(f.get('saved')));
        const name = String(f.get('name')).trim();
        if (!(target > 0) || !(saved >= 0) || !name)
          return setError('Escribe un nombre, una meta mayor que cero y un ahorro válido.');
        onSave({ id: draftId, name, target, saved, emoji });
      }}
    >
      <div className="emoji-picker" role="group" aria-label="Icono de tu meta">
        {['✈️', '🌱', '🏡', '🐱', '💻', '✨'].map((em, i) => (
          <button
            key={em}
            className={emoji === em ? 'selected' : ''}
            aria-label={['Viaje', 'Tranquilidad', 'Casa', 'Gato', 'Computadora', 'Sueño'][i]}
            aria-pressed={emoji === em}
            type="button"
            onClick={() => setEmoji(em)}
          >
            {em}
          </button>
        ))}
      </div>
      <label>
        ¿Para qué estás ahorrando?
        <input
          name="name"
          placeholder="Ej. Mi próximo viajecito"
          defaultValue={goal?.name}
          maxLength={100}
          required
        />
      </label>
      <div className="form-grid">
        <AmountInput label="Mi meta" name="target" value={goal?.target} />
        <AmountInput label="Ya tengo ahorrado" name="saved" value={goal?.saved || 0} allowZero />
      </div>
      <p className="inline-tip">
        Tus metas llevan un registro de dinero que ya apartaste. No descuentan ni duplican
        movimientos en tu balance.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onClose}>
          Cancelar
        </button>
        <button className="button primary" type="submit">
          Guardar mi meta
        </button>
      </div>
    </form>
  );
}
