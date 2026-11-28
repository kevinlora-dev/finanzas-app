import { Brand, Michi } from './components';
export function CloudLoading({
  error,
  retry,
  logout,
}: {
  error?: string | null;
  retry?: () => void;
  logout?: () => void;
}) {
  return (
    <main className="cloud-loading">
      <Brand />
      <Michi />
      <h1>{error ? 'Tu espacio sigue a salvo' : 'Preparando tu rinconcito…'}</h1>
      <p role={error ? 'alert' : 'status'}>
        {error || 'Buscando tus últimos movimientos y sueños.'}
      </p>
      <div className="backup-actions">
        {retry && (
          <button className="button primary" onClick={retry}>
            Volver a intentar
          </button>
        )}
        {logout && (
          <button className="button secondary" onClick={logout}>
            Cerrar sesión
          </button>
        )}
      </div>
    </main>
  );
}
