# Sistema de gestión de ventas – Sauna El Edén (Llallagua)
Proyecto de Ingeniería de Software (AUP). Aplicación web publicada en **GitHub Pages** con base de datos **PostgreSQL en Supabase** (plan gratuito). Sin instalar nada.

## Puesta en marcha
1. Crea un proyecto en supabase.com (gratis).
2. **SQL Editor**: pega y ejecuta `supabase/1_tablas.sql`.
3. **Authentication › Users › Add user**: crea la cuenta de la propietaria y la de recepción (marca *Auto Confirm User*). En **Authentication › Sign In / Providers**, desactiva *Allow new users to sign up*.
4. Edita los correos de `supabase/2_perfiles.sql` y ejecútalo en el SQL Editor.
5. **Project Settings › API**: copia *Project URL* y la clave *anon public* en `js/config.js`.
6. Sube todo a GitHub y en **Settings › Pages** elige rama `main`, carpeta `/ (root)`.

## Estructura
`index.html`, `login.html` · `css/styles.css` · `js/` (`config.js`, `api.js` acceso a datos, `app.js`, `ui.js`, `crud.js`, `modules/` con ventas, reservas, clientes, servicios, insumos, reportes) · `supabase/` (SQL) · `guias/PowerBI.md`.

## Reglas de negocio
Tiempos de 30 min, 1 h, 1 h 30 y 2 h. Cobro proporcional al tiempo con la tarifa del tipo (Bs 12 / 22 / 25 / 28) tomada como precio por hora (supuesto a confirmar). Una sauna ocupada no se puede reasignar (índice único en la base). Reserva rechazada si no quedan saunas de ese tipo a esa hora.
