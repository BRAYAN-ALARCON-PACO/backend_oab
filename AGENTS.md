# Backend OAB — guía para agentes

API del portal de seguimiento académico de la **Unidad Educativa Oscar Alfaro "B"** (El Alto, Bolivia). Este repositorio es **`backend_oab`** (NestJS). El cliente web está en el repo hermano **`../frontend_oab`**; su guía vive en `frontend_oab/AGENTS.md`.

**Regla de oro:** no romper contratos HTTP ya consumidos por el frontend, no exponer datos sensibles en respuestas y acotar siempre el acceso por rol y contexto académico (inscripción, supervisión, paralelo, dicta).

---

## 1. Stack y dependencias

| Capa | Tecnología | Uso en el proyecto |
|------|------------|-------------------|
| Runtime | **Node.js** (LTS recomendado) | Servidor HTTP |
| Framework | **NestJS 11** | Módulos, inyección, guards, pipes |
| Lenguaje | **TypeScript 5** | Todo el código en `src/` |
| Base de datos | **PostgreSQL** + driver **pg** | Persistencia relacional |
| ORM | **TypeORM 0.3** | Entidades, repositorios, migraciones |
| Autenticación | **Passport** (local + JWT), **@nestjs/jwt**, **bcrypt** | Login, access/refresh, hash de contraseñas |
| Validación entrada | **class-validator**, **class-transformer** | DTOs y `ValidationPipe` global |
| Configuración | **@nestjs/config**, esquema **Joi** | Variables de entorno tipadas y obligatorias |
| Seguridad HTTP | **helmet**, **cookie-parser**, **@nestjs/throttler** | Cabeceras, cookies, rate limit |
| Archivos estáticos | **@nestjs/serve-static** | Galería en `/imagenes` |
| Pruebas | **Jest 30**, **supertest** (e2e en `test/`) | `*.spec.ts` co-localizados |

No añadir otro ORM ni sustituir la pila de auth sin decisión explícita del equipo.

---

## 2. Entorno y configuración

### Servidor y API

| Concepto | Valor por defecto (local) |
|----------|---------------------------|
| Puerto | **3000** (`PORT` en `.env`) |
| Prefijo global | **`/api/v1`** (`src/common/constants/api.constants.ts`) |
| URL ejemplo | `http://localhost:3000/api/v1` |

El frontend en desarrollo apunta a esa URL vía `NEXT_PUBLIC_API_URL`.

### Variables de entorno

Definición y validación en **`src/config/env.validation.ts`**. Entre las obligatorias:

- **Base de datos:** `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`
- **JWT:** `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (mínimo 32 caracteres), `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`
- **CORS:** `FRONTEND_URL` (en producción puede ser varios orígenes separados por coma)
- **Entorno:** `NODE_ENV`, `DB_SYNCHRONIZE` (debe ser **false** en producción), `DB_SSL` opcional

Seed del administrador inicial: prefijos `SEED_ADMIN_*` (ver mismo archivo Joi).

### Comandos

```bash
npm run start:dev      # desarrollo con watch
npm run build          # compila a dist/
npm run start:prod     # node dist/main.js
npm run lint
npm test
npm run test:e2e
npm run migration:run  # aplica migraciones pendientes
npm run migration:revert
npm run seed
npm run seed:fresh
```

Procedimiento de migraciones: **`src/database/MIGRATIONS.md`**.

### Git

Repositorio **independiente** del frontend. En Windows, si `git` no está en PATH: `"C:\Program Files\Git\bin\git.exe"`.

---

## 3. Arquitectura de la aplicación

### Arranque y pipeline HTTP

1. **`main.ts`** — crea la app Nest y escucha en `PORT`.
2. **`configureNestApp()`** (`src/config/configure-app.ts`) — prefijo `api/v1`, helmet, cookies, CORS con `credentials: true`, `ValidationPipe` (whitelist, forbidNonWhitelisted, transform), `ClassSerializerInterceptor`.
3. **`app.module.ts`** — importa dominios, TypeORM, throttler, guards globales.

### Seguridad y autorización

| Mecanismo | Ubicación / uso |
|-----------|-----------------|
| JWT obligatorio por defecto | `JwtAuthGuard` global; rutas públicas con `@Public()` |
| Roles | `@Roles(NombreRol.*)` + `RolesGuard` |
| Usuario en request | `@CurrentUser()` → `UsuarioAutenticado` |
| Estrategia JWT | Bearer **o** cookie `accessToken` (`auth/strategies/jwt.strategy.ts`) |
| Login local | `LocalStrategy` + `AuthGuard('local')` en `POST /auth/login` |
| Refresh rotativo | `refresh_token` en BD, `jti` en JWT refresh, revocación en logout/reuso |
| Cookies auth | `accessToken`, `refreshToken` httpOnly en login/refresh (`auth/auth-cookie.ts`) |
| Throttling | `@Throttle()` en login/register; guard global por defecto |

**Roles (`NombreRol`):** `administrador`, `docente`, `estudiante`, `tutor`. Deben coincidir con el frontend (`frontend_oab/src/constants/roles.ts`).

**Tutor y estudiante:** vínculo en tabla `supervisa`. Endpoints que operan sobre un estudiante como tutor deben usar `SupervisaService.assertTutorSupervisa` y, donde aplique, `TutorSupervisaGuard`.

**IDs en rutas:** usar **`IdPipe`** (enteros estrictamente positivos). **Fechas** en query: **`FechaPipe`**.

### Contrato de respuesta

- Los controllers **no** devuelven entidades TypeORM crudas.
- Patrón: funciones `algoPublico(entity)` en `dto/*-publico.ts` (sin `password`, campos internos ni relaciones excesivas).
- Entrada: `dto/*.dto.ts` con decoradores class-validator.

### Integración con el frontend (sesión)

El navegador habla con Next.js (:3001), que expone un **BFF** (`/api/auth/*`) y replica cookies en el dominio de la app. Esta API sigue siendo la fuente de verdad para emitir y validar JWT. Debe seguir aceptando:

- `Authorization: Bearer <access>`
- Cookie `accessToken` / `refreshToken` (útil en llamadas server-side y compatibilidad)

CORS en desarrollo incluye `http://localhost:3001` con credenciales.

---

## 4. Estructura del código (`src/`)

### Capas transversales

| Carpeta | Responsabilidad |
|---------|-----------------|
| `common/` | Decorators (`@Public`, `@Roles`, `@CurrentUser`), guards, enums (`NombreRol`, `AccionLog`), interfaces JWT, pipes (`IdPipe`, `FechaPipe`), utilidades (fechas La Paz) |
| `config/` | Validación env, configuración Express compartida |
| `database/` | Migraciones, seeders, `typeorm.config.ts` (CLI) |
| `auth/` | Login, refresh, logout, register, cambio de contraseña, entidad `RefreshToken` |
| `log-actividad/` | Registro de acciones (login, logout, etc.) |

### Dominios de negocio (módulos en `app.module.ts`)

| Módulo / carpeta | Dominio |
|------------------|---------|
| `rol/`, `usuario/` + `administrador/`, `docente/`, `estudiante/`, `tutor/` | Cuentas y perfiles |
| `usuario/supervisa/` | Relación tutor–estudiante |
| `estructura/` | Nivel, grado, paralelo, materia, trimestre |
| `asignacion/` | Dicta, asesora, días de clase |
| `inscripcion/` | Matrícula por año y paralelo |
| `calificacion/` | Categorías, actividades, evaluaciones |
| `comunicacion/` | Asistencia, citación, observación, alerta, permiso |
| `aviso/` | Anuncio, comunicado (acotado por paralelo/rol), notificación |
| `orientacion/` | Tests vocacionales, dimensiones, carreras, informes |
| `imagen/` | Carga y metadatos de imágenes (públicas bajo `/imagenes`) |

### Plantilla de un submódulo Nest

```
<dominio>/
  <dominio>.module.ts
  <dominio>.controller.ts
  <dominio>.service.ts
  <dominio>.service.spec.ts
  dto/
    <dominio>.dto.ts          # entrada (crear/actualizar)
    <dominio>-publico.ts      # salida + RELACIONES_* si aplica
  entities/
    <dominio>.entity.ts
```

Importar repositorios con `TypeOrmModule.forFeature([...])`. Exportar servicios que otros módulos necesiten.

### Base de datos

- **Esquema solo vía migraciones** (`src/database/migrations/`). Tras cambiar entidades: generar migración y commitearla.
- Entidades registradas en la app vía `database/typeorm.config.ts` y en `typeorm.config.ts` (raíz) para el CLI.
- Zona horaria de negocio para año escolar / inscripción vigente: utilidades en `common/utils/fecha-la-paz.util.ts`.

### Recursos acotados por contexto (checklist)

Al listar o leer datos sensibles (comunicados, citaciones, notas, etc.):

- **Administrador:** según reglas del módulo (a menudo acceso amplio).
- **Docente:** paralelos/materias donde **dicta** (`dicta`).
- **Estudiante:** inscripción **vigente** (año actual en zona La Paz).
- **Tutor:** paralelos de estudiantes **supervisados** con inscripción vigente.

No devolver listados globales a tutor/estudiante sin filtro.

---

## 5. Convenciones de implementación

- **Idioma:** comentarios y mensajes de excepción en **español** claro.
- **Contraseñas:** `bcrypt`, política fuerte en DTOs (`PASSWORD_FUERTE` en `common/constants/auth.constants.ts`).
- **Errores HTTP:** `NotFoundException`, `ForbiddenException`, `BadRequestException` según corresponda; mensajes comprensibles para el cliente.
- **Tests:** añadir o actualizar `*.spec.ts` cuando cambie lógica de autorización o reglas de negocio.
- **Sin secretos** en el repositorio; solo `.env` local / variables del despliegue.

### Evitar sin acuerdo

- `synchronize: true` en producción.
- Endpoints que filtren solo por `id` sin comprobar rol/contexto.
- Devolver hashes, tokens o campos `@Exclude()` en JSON público.
- Dependencias duplicadas de auth o validación.

---

## 6. Verificación antes de entregar

```bash
npm run build
npm run lint
npm test
```

Si modificas guards globales, auth o bootstrap: ejecutar también **`npm run test:e2e`**.

Tras cambios de esquema, probar **`npm run migration:run`** contra una BD de desarrollo.

---

## 7. Mapa rápido

| Tarea | Dónde |
|-------|--------|
| Nuevo recurso REST | Módulo de dominio + DTO público + registrar en módulo padre si aplica |
| Regla de tutor | `usuario/supervisa/supervisa.service.ts` |
| Ajustar CORS / prefijo | `config/configure-app.ts`, `api.constants.ts` |
| Nueva variable env | `config/env.validation.ts` + documentar en `.env.example` si existe |
| Migración | `npm run migration:run` / nueva carpeta en `database/migrations/` |
| Consumo desde UI | Coordinar ruta en `frontend_oab/src/constants/api.ts` y servicio en features |

---

## 8. Relación con el frontend

| Backend | Frontend |
|---------|----------|
| `POST /auth/login` | BFF `POST /api/auth/login` |
| `POST /auth/refresh` | BFF `POST /api/auth/refresh` |
| `GET /auth/me` | BFF `GET /api/auth/me` |
| Resto de `/api/v1/*` | `http-client.ts` + `API_ROUTES` |

Documentación del cliente: **`../frontend_oab/AGENTS.md`**.