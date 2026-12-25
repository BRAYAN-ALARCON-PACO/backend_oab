# Despliegue — un solo origen

El navegador usa un único dominio. Las rutas `/api/*` del frontend se reescriben al backend interno (Next.js `rewrites` o proxy inverso).

## Variables

| Variable | Descripción |
|----------|-------------|
| `COOKIE_SECURE` | Cookies solo HTTPS (`true` en producción si no se define) |
| `COOKIE_DOMAIN` | Dominio opcional de cookies |
| `TRUST_PROXY` | Saltos de proxy (`1` detrás de nginx/Vercel) |
| `STORAGE_PUBLIC_URL` | Prefijo HTTPS público de imágenes |
| `SEED_ADMIN_PASSWORD` | Obligatoria en producción |

## Next.js rewrites (ejemplo)

```js
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: `${process.env.BACKEND_INTERNAL_URL}/api/v1/:path*`,
    },
  ];
}
```

## Migraciones

`DB_SYNCHRONIZE=false` siempre. Aplicar con `npm run migration:run` (dev) o `migration:run:prod` (imagen).

**Docker Compose:** el servicio `migrate` termina antes de levantar `api` (`depends_on: service_completed_successfully`). Health del API: `GET /api/v1/health`.

**Frontend develop:** `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` (sin BFF en esta rama; login devuelve `accessToken` y `refreshToken` en JSON además de cookies).

## Datos legacy

La migración `1797400000000-PsicologoRolAndMigrateCargo` convierte administradores con cargo enum `PSICOLOGO` a fila en `psicologo` y rol `psicologo`. En datos de prueba, use `npm run seed:fresh` (usuarios en `seed-fixtures.ts`: `psi.orientador`).