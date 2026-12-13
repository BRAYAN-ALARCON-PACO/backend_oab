# Migraciones TypeORM

El esquema de la base de datos se gestiona **solo con migraciones** (`DB_SYNCHRONIZE=false`).

## Comandos

| Comando | Uso |
|---------|-----|
| `npm run migration:run` | Aplica migraciones pendientes. |
| `npm run migration:revert` | Revierte la última migración. |

Tras modificar entidades, generar una nueva migración (PowerShell):

```powershell
npm run typeorm -- -d ./typeorm.config.ts migration:generate ./src/database/migrations/DescripcionDelCambio
```

La BD debe estar al día (`migration:run`) antes de generar; TypeORM compara entidades con el esquema actual.

## Arranque local

1. Crear la base vacía en PostgreSQL (mismo nombre que `DB_NAME` en `.env`).
2. `npm run migration:run`
3. `npm run start:dev` (el seed de roles y administrador inicial corre al arrancar si no hay admin).

## Producción

- `NODE_ENV=production` desactiva `synchronize` en la app.
- En el deploy: `npm run migration:run` y luego levantar la aplicación.

## Migración inicial

- `src/database/migrations/1796851111199-InitialSchema.ts` — esquema completo del sistema.