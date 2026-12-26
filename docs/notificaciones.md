# Notificaciones in-app (v2)

## HTTP (`/api/v1/notificacion`)

| Método | Ruta | Respuesta |
|--------|------|-----------|
| GET | `/mias` | Array gestión vigente (`esLeida`, `idReferencia`, `idUsuarioEstudiante` opcional). Query: `tipo` (enum), `soloNoLeidas`, `limit`, `antesDeId` (cursor, id menor). |
| GET | `/mias/contador` | `{ noLeidas }` — mismo filtro de gestión que `/mias` |
| PATCH | `/mias/leer-todas` | `{ actualizadas }` (solo gestión vigente) |
| PATCH | `/:id/leida` | `{ idNotificacion, esLeida: true }` |
| DELETE | `/:id` | Solo `ADMINISTRADOR` |

Disparadores vía eventos (`@nestjs/event-emitter`) tras persistir en dominio.

## Catálogo de tipos

| Tipo | Evento | Destinatarios | id_referencia |
|------|--------|---------------|---------------|
| ALERTA | `alerta.generada` | Estudiante, tutores, asesor(es) del paralelo en gestión vigente | `alerta.id_alerta` |
| CITACION | `citacion.programada` | Tutores; asesor del paralelo si el emisor no es el asesor | `citacion.id_citacion` |
| COMUNICADO | `comunicado.publicado` | Estudiantes y tutores del paralelo | `comunicado.id_comunicado` |
| PERMISO | `permiso.solicitado` / `permiso.resuelto` | Admins / tutor(es) vinculados | `permiso.id_permiso` |
| INFORME | `informe.pendiente` / `informe.aprobado` | Psicólogos / estudiante | `informe_vocacional.id_informe` |
| ASISTENCIA | `asistencia.falta` | Tutores | `asistencia.id_asistencia` |

## id_referencia por tipo

| Tipo | Entidad referenciada |
|------|----------------------|
| ALERTA | Fila en `alerta` |
| CITACION | Fila en `citacion` |
| COMUNICADO | Fila en `comunicado` |
| PERMISO | Fila en `permiso` |
| INFORME | Fila en `informe_vocacional` |
| ASISTENCIA | Fila en `asistencia` |

Las alertas automáticas usan **dedupe diario** por usuario, tipo e `id_referencia` al notificar (evita duplicados si se ejecuta `POST /alerta/generar` más de una vez el mismo día).

## id_usuario_estudiante en listado

Se resuelve por lote según tipo: inscripción (alerta/citación), asistencia, informe, o asistencia vinculada a permiso.

## Alertas automáticas (backend)

Variables: `ALERTA_UMBRAL_CRITICO` (p. ej. 40), `ALERTA_MARGEN_PRECAUCION` (10), `ALERTA_TOPE_PRECAUCION` (cantidad de estudiantes en banda de precaución, p. ej. 4). Nivel 4: promedio ≤ umbral. Nivel 3: banda (umbral, umbral+margen], top N por paralelo. Motivo con prefijo `Seguimiento semanal: `.

## Datos demo (desarrollo)

Comando (solo si `NODE_ENV !== production`):

```bash
npm run notificaciones:demo -- <username>
```

- Elimina notificaciones previas del usuario cuyo título empieza con `[DEMO]`.
- Crea una fila por cada `TipoNotificacion` (10), con fechas en La Paz (hoy ×2, ayer, hace 2/3/6/10 días), mezcla de leídas y no leídas, e `idReferencia` distintos.
- **`idReferencia` en demo:** por tipo se intenta usar un id real accesible para el usuario del CLI: estudiante propio o tutelados (`supervisa`), vía inscripción vigente cuando aplica (alerta, citación, evaluación). Comunicado, permiso, anuncio o informe global si no hay vínculo. Si no existe fila en BD, se usa `1000 + índice` (como antes). Sirve para probar navegación con `?ref=` y resaltado en listas.
- Sirve para probar el centro de notificaciones (secciones Hoy / Ayer / Hace N días) sin tocar el contrato HTTP.