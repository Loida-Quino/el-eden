# Sistema de gestión de ventas – Sauna El Edén (Llallagua)
Proyecto de Ingeniería de Software. Aplicación web publicada en **GitHub Pages** con base de datos **PostgreSQL en Supabase** (plan gratuito). Sin instalar nada.


## Estructura
`index.html`, `login.html` · `css/styles.css` · `js/` (`config.js`, `api.js` acceso a datos, `app.js`, `ui.js`, `crud.js`, `modules/` con ventas, reservas, clientes, servicios, insumos, reportes) 

## Reglas de negocio
Tiempos de 30 min, 1 h, 1 h 30 y 2 h. Cobro proporcional al tiempo con la tarifa del tipo (Bs 12 / 22 / 25 / 28) tomada como precio por hora (supuesto a confirmar). Una sauna ocupada no se puede reasignar (índice único en la base). Reserva rechazada si no quedan saunas de ese tipo a esa hora.
