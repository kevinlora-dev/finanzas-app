import { createClient } from '@supabase/supabase-js';
import { emptyData, validateData, type Data } from './model';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const cloudConfigured = Boolean(url && key);
export const cloudConfigIncomplete = Boolean(url) !== Boolean(key);
// Only a public browser key belongs here. RLS and the authenticated user protect the records.
export const supabase = cloudConfigured
  ? createClient(url!, key!, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, signal: init?.signal || AbortSignal.timeout(15000) }),
      },
    })
  : null;

export type CloudSnapshot = { data: Data; revision: number };

export function decodeSnapshot(row: unknown): CloudSnapshot {
  if (
    !row ||
    typeof row !== 'object' ||
    !('data' in row) ||
    !('revision' in row) ||
    !Number.isSafeInteger(row.revision) ||
    Number(row.revision) < 1
  ) {
    throw new Error('La copia de tu cuenta no tiene un formato válido. No se ha sobrescrito.');
  }
  return { data: validateData(row.data), revision: Number(row.revision) };
}

export async function readCloud(userId: string): Promise<CloudSnapshot> {
  if (!supabase) throw new Error('La sincronización todavía no está configurada.');
  const { data, error } = await supabase
    .from('finance_accounts')
    .select('data, revision')
    .eq('user_id', userId)
    .maybeSingle();
  if (error)
    throw new Error('No pudimos cargar tu cuenta. Comprueba tu conexión o inténtalo de nuevo.');
  return data ? decodeSnapshot(data) : { data: emptyData(), revision: 0 };
}

export async function writeCloud(data: Data, revision: number): Promise<CloudSnapshot | null> {
  if (!supabase) throw new Error('La sincronización todavía no está configurada.');
  const result = await supabase.rpc('save_finance_account', {
    next_data: validateData(data),
    expected_revision: revision,
  });
  if (result.error?.code === '40001') return null;
  if (result.error)
    throw new Error(
      'No se confirmó el guardado en la nube. Conservamos tu formulario; comprueba la conexión y vuelve a intentar.',
    );
  return decodeSnapshot(result.data);
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('La sincronización todavía no está configurada.');
  let settings: { external?: { google?: boolean } };
  try {
    const response = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key! },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Settings unavailable');
    settings = await response.json();
  } catch {
    throw new Error('No pudimos conectar. Revisa tu conexión y vuelve a intentarlo.');
  }
  if (!settings.external?.google)
    throw new Error(
      'El acceso con Google todavía se está preparando. Vuelve a intentarlo cuando esté activado.',
    );
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${window.location.pathname}`,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) throw new Error('No pudimos abrir Google. Inténtalo de nuevo en unos segundos.');
}

export async function signOutCloud() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error)
    throw new Error('No pudimos cerrar la sesión. Revisa tu conexión y vuelve a intentarlo.');
}
