# Michi Finanzas 💜

Un rincón de finanzas personales para Sandra Benavides, hecho con cariño por Kevin Lora para su cumpleaños del **27 de noviembre**. React, TypeScript, Vite, Recharts y dos gatitos originales en SVG: atigrado crema y negro de ojos verdes. Diseño adaptable a celular, tipografías locales y animaciones que respetan la preferencia de movimiento reducido.

## Tu cuenta en todos tus dispositivos

La versión con Supabase usa **Continuar con Google**. Entrando con la **misma cuenta de Google** desde laptop, celular y tablet se accede a los mismos movimientos, gastos fijos, presupuestos y metas. Cada cuenta tiene sus propios datos; las cuentas de Kevin y Sandra no comparten registros.

Los cambios se confirman después de guardarse en Supabase. La app consulta novedades al volver a la pestaña, al recuperar conexión y cada 15 segundos mientras está visible. Puedes usar **Actualizar** para consultarlas antes. Hace falta internet para guardar; no hay una cola de cambios sin conexión. Si falla un guardado, el formulario permanece abierto.

Las actualizaciones usan revisiones y una fusión de cambios independientes. Si dos dispositivos editan el mismo registro, la app pide revisar la versión actualizada en vez de sobrescribirla. Restaurar o borrar una cuenta también comprueba su revisión.

La web y su código son públicos. Los datos financieros están en la base de datos, protegidos por la identidad de la cuenta y reglas de acceso del servidor. El navegador conserva la sesión de acceso; la versión en la nube no escribe una copia financiera nueva en `localStorage`. Los administradores del proyecto Supabase pueden administrar la base de datos.

## Qué puedes hacer

- Ver ingresos, gastos, balance **del mes**, gastos hormiga, evolución diaria y distribución por categorías.
- Crear, editar y eliminar movimientos; buscar, filtrar, ordenar, paginar y exportar resultados a CSV.
- Configurar gastos fijos y registrar un pago por compromiso y mes. Los pendientes no se descuentan del balance; los vencimientos se ajustan a meses cortos.
- Definir presupuestos por categoría y compararlos con los gastos del mes seleccionado.
- Crear metas y registrar ahorros ya apartados. **Las metas no son transferencias ni descuentos del balance.**
- Descargar y restaurar copias JSON, con validación y confirmación antes de reemplazar datos.
- Explorar un ejemplo ficticio que no se guarda en la cuenta y se descarta al salir o recargar.
- Leer una dedicatoria de cumpleaños en tono de amistad.

La moneda inicial es **PEN (soles peruanos)**. Los montos se almacenan en céntimos enteros. Se acepta punto o coma decimal, sin separadores de miles. Cambiar la moneda cambia la etiqueta, sin convertir importes. El balance mensual no arrastra saldos anteriores.

## Configurar Google y Supabase

El proyecto de Supabase es **michi-finanzas**, referencia `jiiyijumsjasplvsedhp`. El proveedor Google y las direcciones de retorno están configurados. El cliente OAuth pertenece al proyecto de Google Cloud **Michi Finanzas** (`rational-photon-516103-e4`) y su audiencia está **en producción**, con permisos básicos de identidad.

El 29 de noviembre de 2026 se verificó el acceso con Google desde la web publicada, el guardado de un movimiento ficticio de S/ 0,01, su lectura desde otra pestaña y tras recargar, y su eliminación sincronizada. El registro de prueba se eliminó al terminar. La comprobación utilizó dos pestañas del mismo navegador, no dispositivos físicos distintos.

Estas instrucciones permiten revisar o recrear la configuración:

1. En [Google Auth Platform](https://console.cloud.google.com/auth/overview), crea o selecciona un proyecto. Configura la audiencia y el nombre de la app. Usa solamente los permisos de identidad: `openid`, correo y perfil. Si usas modo de prueba, incluye las cuentas que lo probarán entre los usuarios permitidos.
2. Crea un cliente OAuth de tipo **Aplicación web**. Configura estos valores:

   | Campo                         | Valor                                                       |
   | ----------------------------- | ----------------------------------------------------------- |
   | Origen JavaScript autorizado  | `https://kevinlora-dev.github.io`                           |
   | URI de redirección autorizada | `https://jiiyijumsjasplvsedhp.supabase.co/auth/v1/callback` |

3. En [Supabase](https://supabase.com/dashboard/project/jiiyijumsjasplvsedhp), abre **Authentication → Sign In / Providers → Google**, activa el proveedor e introduce allí el Client ID y el Client Secret de Google. El secreto se guarda exclusivamente en Supabase: **nunca en React, GitHub ni archivos `VITE_*`**.
4. En **Authentication → URL Configuration**, configura **Site URL** como `https://kevinlora-dev.github.io/finanzas-app/` y añade esa misma dirección a las redirecciones permitidas. Para desarrollo puedes añadir la dirección exacta de Vite, por ejemplo `http://127.0.0.1:5173/`.
5. Prueba el ingreso desde el sitio publicado y desde un segundo navegador con la misma cuenta. Crea un movimiento de prueba, confirma que aparece en ambos y elimínalo al terminar.

Guía oficial: [configurar el acceso con Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

La pantalla de consentimiento incluye enlaces públicos a [Privacidad](https://kevinlora-dev.github.io/finanzas-app/privacy.html) y [Condiciones de uso](https://kevinlora-dev.github.io/finanzas-app/terms.html), también disponibles desde la bienvenida y el pie de la app.

Para usar un proyecto Supabase nuevo, aplica los archivos de `supabase/migrations/` en orden de nombre desde el SQL Editor. No repitas migraciones que ya estén aplicadas. Actualiza la URL y la clave pública del build y configura el callback de ese nuevo proyecto.

## Desarrollo local

Requiere **Node.js 22.12 o superior** y npm.

```bash
npm ci
```

Copia `.env.example` a `.env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con la URL y la clave **publishable** del proyecto. Este archivo está excluido de Git. Reinicia Vite después de cambiarlo.

```bash
npm run dev
npm test
npm run build
npm run preview
```

Sin ambas variables, se habilita el modo local original: usuario **Sandra**, clave **2711**. Es una bienvenida de cumpleaños, no autenticación privada. Sus datos viven solamente en ese navegador. Una configuración parcial muestra un error y no cambia silenciosamente al modo local.

## Datos de la versión anterior

En el mismo navegador donde existan registros locales, entra con Google y abre **Ajustes → Tus registros de antes → Copiar a mi cuenta**. La confirmación muestra la cuenta de destino y explica que reemplazará sus datos en todos los dispositivos. La copia local original se conserva. También puedes descargar una copia JSON desde la versión anterior y restaurarla desde Ajustes.

Los datos locales dependen del origen de la página: los de `localhost` no aparecen automáticamente en GitHub Pages. En ese caso usa la copia JSON. Descarga copias periódicas también cuando uses la nube. Cerrar sesión no elimina los registros.

## GitHub Pages

1. Sube el proyecto a `main` de `kevinlora-dev/finanzas-app`.
2. En **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions**.
3. Ejecuta **Actions → Publicar Michi Finanzas → Run workflow**, si no empezó automáticamente.
4. Comprueba que `build` y `deploy` terminen correctamente. La app está publicada en [Michi Finanzas](https://kevinlora-dev.github.io/finanzas-app/); cada cambio en `main` ejecuta las pruebas y actualiza la publicación.

El workflow contiene la URL de Supabase y su clave pública publishable. Esta clave está diseñada para el navegador; las reglas de acceso de la base de datos son las que protegen los registros. Nunca sustituyas esa clave por una `service_role` o `sb_secret_*`.

El build usa rutas relativas para el subdirectorio de Pages. La navegación interna no requiere reglas de servidor. No publiques `node_modules/`, `.env.local` ni respaldos financieros.

## Verificación y estructura

- `src/App.tsx`, `src/components.tsx`, `src/styles.css`: pantallas y formularios.
- `src/Michi.tsx`: ambos gatitos, con variantes de regalo, finanzas y descanso.
- `src/model.ts`, `src/model.test.ts`: cálculos, importaciones, validación, CSV y almacenamiento local.
- `src/CloudGate.tsx`, `src/cloud.ts`: sesión Google y acceso a Supabase.
- `src/useCloudStore.ts`, `src/sync.ts`, `src/sync.test.ts`: sincronización, reintentos y conflictos.
- `supabase/migrations/`: tabla privada por cuenta y función de guardado atómico.
- `supabase/verify-access.sql`: prueba de aislamiento, acceso anónimo, revisiones y permisos; sus datos temporales se revierten al terminar.
- `.github/workflows/`: pruebas y publicación.

La RPC pública `save_finance_account` usa `SECURITY INVOKER` y delega en una función del esquema privado, con `search_path` fijo y sin acceso anónimo. La función privada no recibe un usuario de destino: obtiene exclusivamente `auth.uid()`. La tabla solo concede lectura propia a usuarios autenticados; las escrituras pasan por esa función para comprobar la revisión. El script de acceso verifica estas restricciones.
