# Reportes con Power BI

1. En la app (usuario `mary`) entra a **Reportes › Descargar CSV** (elige el rango de fechas).
2. En Power BI Desktop: **Obtener datos › Texto/CSV** y elige `ventas_sauna_eden.csv`. En *Configuración regional* del origen usa **Inglés (EE. UU.)** para que `monto` lea bien los decimales. Convierte `fecha` a tipo Fecha, `ingreso`/`fin`/`salida` a Fecha/hora.
3. Medidas DAX sugeridas:
   - `Ingresos = SUM(ventas[monto])`
   - `Usos = COUNTROWS(ventas)`
   - `Ticket promedio = DIVIDE([Ingresos],[Usos])`
   - `Horas vendidas = SUM(ventas[duracion_min]) / 60`
4. Visuales sugeridos: tarjetas (Ingresos, Usos, Ticket promedio), columnas de Ingresos por `fecha`, anillo de Usos por `tipo`, barras de Usos por hora de `ingreso`, tabla Top clientes (`cliente`, Usos, Ingresos) y segmentadores de fecha y tipo.
5. Para verlo dentro de la app: **Archivo › Insertar informe › Publicar en la web**, copia el enlace `https://app.powerbi.com/view?r=…` y pégalo en **Reportes › Power BI**. Ese enlace es público; usa datos de prueba.
6. Para actualizar, vuelve a descargar el CSV, reemplaza el archivo y pulsa **Actualizar**.

Conexión directa a la base: instala el controlador ODBC de SQLite y apunta a `data/eden.db`; la tabla principal es `ventas`.

## Conexión directa a la base en la nube (Supabase)
En Power BI Desktop: **Obtener datos › Base de datos PostgreSQL**. Los datos del servidor (host, puerto, usuario y contraseña) están en Supabase › Project Settings › Database › Connection string (usa el *Session pooler*). Importa las tablas `ventas`, `saunas`, `tipos` y `clientes` y relaciónalas por sus `id`. Así el informe se actualiza sin descargar el CSV. Ignora la sección ODBC de arriba: ya no hay archivo local.
