# Seeders manuales (datos de prueba)

Poblado idempotente de las **37 tablas** de negocio vía TypeORM (`EntityManager`), sin usar servicios Nest ni `synchronize`.

## Requisitos previos

1. Base de datos creada y esquema al día: `npm run migration:run`
2. Variables de conexión en `.env` (`DB_*`)

## Variables opcionales

| Variable | Uso |
|----------|-----|
| `SEED_PASSWORD` | Contraseña de todos los usuarios de prueba (default: `Test123*`) |
| `SEED_ALLOW_RESET=true` | Obligatorio para `npm run seed:fresh` |

`seed:fresh` **no** corre si `NODE_ENV=production`.

## Comandos

```powershell
# Primera carga o reset completo de datos de prueba
$env:SEED_ALLOW_RESET="true"
npm run seed:fresh

# Re-ejecutar sin borrar (no duplica filas si ya está sembrado)
npm run seed
```

Al finalizar se imprime el **conteo por tabla**.

## Estructura

- `run-seeders.ts` — entrada, transacción única, `seed:fresh` con `TRUNCATE … CASCADE` (no toca `migrations`)
- `00-rol.seeder.ts` … `36-informe-vocacional.seeder.ts` — orden de dependencias FK
- `seed-fixtures.ts`, `fechas.ts`, `find-or-create.ts`, `seed-context.ts`

El arranque de Nest (`DatabaseSeedService`) es independiente: si ya existen administradores en BD, no crea el admin de `SEED_ADMIN_*`.

---

## Contraseña

Todos los usuarios listados abajo: **`SEED_PASSWORD`** o **`Test123*`**.

---

## Usuarios de prueba

### Administradores

| Username | CI | cambio_pswd | Cargo | Nombre |
|----------|-----|-------------|-------|--------|
| `admin.director` | 1000001 | sí | Dirección (secundaria) | Laura Mendoza Vargas |
| `admin.secretaria` | 1000002 | no | Secretaría (secundaria) | Carla Rojas Salazar |
| `admin.director.primaria` | 1000011 | sí | Dirección (primaria) | Jorge Lopez Mamani |
| `admin.secretaria.primaria` | 1000012 | no | Secretaría (primaria) | Sofia Choque Cruz |

Cada administrador tiene `id_nivel` en su fila (secundaria o primaria). En `run-seeders.ts` el seeder de **nivel** corre **antes** que el de administrador; `02-administrador.seeder.ts` asigna `id_nivel` al crear cada fila.

### Psicólogo (rol `psicologo`, no es cargo de administrador)

| Username | CI | cambio_pswd | Especialidad | Nombre |
|----------|-----|-------------|--------------|--------|
| `psi.orientador` | 1000003 | no | Orientación vocacional | Marco Quispe Flores |

### Docentes

| Username | CI | cambio_pswd | Especialidad | Nombre |
|----------|-----|-------------|--------------|--------|
| `doc.matematica` | 2000001 | sí | Matemática | Ricardo Torrico Aguilar |
| `doc.lenguaje` | 2000002 | no | Lenguaje y Literatura | Patricia Soliz Romero |
| `doc.ciencias` | 2000003 | no | Ciencias Naturales | Fernando Cabrera Limachi |
| `doc.orientacion` | 2000004 | no | Orientación vocacional | Gabriela Montaño Paredes |

### Estudiantes

| Username | CI | cambio_pswd | RUDE | Curso | Caso de prueba |
|----------|-----|-------------|------|-------|----------------|
| `est.e1` | 3000001 | sí | RUDE-6A-00001 | 6° A | Alto rendimiento, test completo, informe aprobado |
| `est.e2` | 3000002 | no | RUDE-6A-00002 | 6° A | Notas bajas, faltas, alerta nivel 4, citación |
| `est.e3` | 3000003 | no | RUDE-6A-00003 | 6° A | Rendimiento medio, alerta nivel 2, citación con fecha |
| `est.e4` | 3000004 | no | RUDE-6A-00004 | 6° A | Interés alto en I, notas bajas en CN, informe en revisión |
| `est.e5` | 3000005 | no | RUDE-6A-00005 | 6° A | Test incompleto, sin informe |
| `est.e6` | 3000006 | no | RUDE-5A-00006 | 5° A | Permiso aprobado y asistencias vinculadas |
| `est.e7` | 3000007 | no | RUDE-5A-00007 | 5° A | Permiso pendiente y otro rechazado |
| `est.e8` | 3000008 | no | RUDE-5A-00008 | 5° A | Sin incidencias |

### Tutores

| Username | CI | cambio_pswd | Teléfono | Vínculo principal |
|----------|-----|-------------|----------|-------------------|
| `tut.1` | 4000001 | sí | +59170010001 | E1, E2 (dos hijos) |
| `tut.2` | 4000002 | no | +59170010003 | E5 |
| `tut.3` | 4000003 | no | +59170010004 | E3 (E2 como tutor secundario) |
| `tut.4` | 4000004 | no | +59170010006 | E4 |
| `tut.5` | 4000005 | no | +59170010007 | E6 |
| `tut.6` | 4000006 | no | +59170010008 | E7, E8 |

---

## Datos académicos (resumen)

- Nivel: Secundaria comunitaria, turno mañana
- Grados: 5° y 6°; paralelos **5A**, **6A** (con estudiantes), **6B** (vacío)
- 6 materías, 3 trimestres 2026 (T1 y T2 cerrados, T3 abierto)
- Categorías: Ser 10, Saber 45, Hacer 40, Autoevaluación 5
- Notas en 3 materias × 2 cursos × 3 trimestres × 4 categorías
- Vocacional: tests RIASEC y HEXACO (ficticios), 6 carreras de prueba

## Script legado

`src/database/seeds/seed.ts` y `DatabaseSeedService` no se eliminaron; el comando oficial de datos completos es `npm run seed` / `seed:fresh` sobre esta carpeta.