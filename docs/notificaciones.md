# Notificaciones in-app (v2)

## HTTP (`/api/v1/notificacion`)

| Método | Ruta | Respuesta |
|--------|------|-----------|
| GET | `/mias` | Array gestión vigente (`esLeida`, `idReferencia`, `idUsuarioEstudiante` opcional) |
| GET | `/mias/contador` | `{ noLeidas }` |
| PATCH | `/mias/leer-todas` | `{ actualizadas }` |
| PATCH | `/:id/leida` | `{ idNotificacion, esLeida: true }` |
| DELETE | `/:id` | Solo `ADMINISTRADOR` |

Disparadores vía eventos (`@nestjs/event-emitter`) tras persistir en dominio.

## Catálogo de tipos

| Tipo | Evento | Destinatarios | id_referencia |
|------|--------|---------------|---------------|
| ALERTA | `alerta.generada` | Estudiante, tutores, docentes del paralelo | `alerta.id_alerta` |
| CITACION | `citacion.programada` | Tutores | `citacion.id_citacion` |
| COMUNICADO | `comunicado.publicado` | Estudiantes y tutores del paralelo | `comunicado.id_comunicado` |
| PERMISO | `permiso.solicitado` / `permiso.resuelto` | Admins / tutor(es) vinculados | `permiso.id_permiso` |
| INFORME | `informe.pendiente` / `informe.aprobado` | Psicólogos / estudiante | `informe_vocacional.id_informe` |
| ASISTENCIA | `asistencia.falta` | Tutores | `asistencia.id_asistencia` |

## id_usuario_estudiante en listado

Se resuelve por lote según tipo: inscripción (alerta/citación), asistencia, informe, o asistencia vinculada a permiso.