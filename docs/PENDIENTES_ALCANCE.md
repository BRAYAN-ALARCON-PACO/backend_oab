# Pendientes de alcance por nivel (administrador)

Primera pasada aplicada en: `AdminController` (asistencia paralelo, reportes rendimiento, permisos paralelo), `AnuncioService` (crear/listar/actualizar/eliminar), `PermisoService` (creación admin), `AdminOrientacionService` (panel/citaciones sexto con filtro por nivel del admin).

| Área | Rutas / módulos | Estado |
|------|-----------------|--------|
| Usuarios | `GET/POST /usuario`, CRUD por rol | Sin filtro por nivel |
| Estudiante / tutor / docente (admin) | CRUD administrativo | Sin alcance |
| Importación | `importacion.controller` | Sin alcance |
| Gestión escolar | `gestion-escolar.controller` | Sin alcance |
| Log actividad | `log-actividad` | Sin alcance |
| Estructura | CRUD `nivel` / `grado` / `paralelo` | Sin alcance |
| Consejo | `consejo` | Sin alcance |
| Supervisión | `supervisa` | Sin alcance |
| Catálogos orientación | dimensiones, carreras, etc. | Global (psicólogo) |
| Admin inicio | `GET admin/mi-inicio` | Agregados cross-nivel |
| Reportes | `reportes/riesgo`, `reportes/asistencia`, `indicadores` | Sin filtro por nivel |
| Asistencia POST/PATCH admin | `admin/asistencia` | Sin `assertGrado` en body |
| Listado permisos global | `GET admin/permisos` sin grado/paralelo | Lista todos |

Iteración posterior: extender `AlcanceNivelAdminService` a las filas marcadas.