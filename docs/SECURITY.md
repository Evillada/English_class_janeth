# Seguridad

## Resumen de controles

- **Auth:** Rutas `/admin` y `/portal` exigen sesión (proxy). Login redirige por rol (ADMIN → /admin, GUARDIAN → /portal).
- **APIs:** Todas las rutas de API que tocan datos sensibles exigen usuario y, donde aplica, rol ADMIN. Los acudientes solo acceden a facturas/pagos de sus estudiantes.
- **Cron:** `/api/cron/check-overdue` solo acepta requests con `Authorization: Bearer <CRON_SECRET>`. No hay valor por defecto; debe configurarse en Vercel.
- **Secrets:** `SUPABASE_SERVICE_ROLE_KEY` y `CRON_SECRET` solo en servidor; nunca se exponen al cliente. `.env` está en `.gitignore`.

## Checklist antes de producción

1. **Vercel (o entorno):** Definir `CRON_SECRET` con un valor fuerte y único (ej. generado aleatorio). En Vercel Cron, usar ese mismo valor en el header `Authorization: Bearer <CRON_SECRET>`.
2. **Supabase:** RLS activo en todas las tablas; el backend usa `service_role` solo en rutas que ya validaron rol en la app.
3. **Variables:** No subir `.env` al repo. En Vercel, configurar solo las variables necesarias (NEXT_PUBLIC_*, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET, etc.).
4. **HTTPS:** En producción usar siempre HTTPS (Vercel lo ofrece por defecto).

## Rutas protegidas por rol ADMIN

- `/api/settings` (GET/PATCH)
- `/api/dashboard/stats`
- `/api/expenses/categories`
- `/api/calendar/*` (auth, callback, disconnect, events, status)
- Resto de rutas de escritura/administración (students, classes, invoices, payments, guardians, plans, expenses) ya verificaban ADMIN; se mantiene igual.
