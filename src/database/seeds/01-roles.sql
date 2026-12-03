INSERT INTO rol (nombre, activo, descripcion, fecha_creacion)
VALUES
  (
    'administrador',
    true,
    'Gestiona usuarios, roles y la configuración del seguimiento académico',
    NOW()
  ),
  (
    'docente',
    true,
    'Registra y consulta el seguimiento académico de los estudiantes',
    NOW()
  ),
  (
    'estudiante',
    true,
    'Consulta su información y su seguimiento académico',
    NOW()
  ),
  (
    'tutor',
    true,
    'Consulta el seguimiento académico del estudiante a su cargo',
    NOW()
  )
ON CONFLICT (nombre) DO NOTHING;
