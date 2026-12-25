import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Asistencia } from '../../asistencia/entities/asistencia.entity';
import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { Tutor } from '../../../usuario/tutor/entities/tutor.entity';
import { EstadoPermiso } from '../enums/estado-permiso.enum';

/**
 * TODO(seguridad-datos): vincular permiso con `idUsuarioEstudiante` o `idInscripcion`
 * vía migración y actualizar asistencia/seeders (17-permiso, 18-asistencia) para
 * validar titularidad sin inferir solo por tutor en supervisa.
 */
@Entity('permiso')
export class Permiso {
  @PrimaryGeneratedColumn({ name: 'id_permiso' })
  idPermiso: number;

  @Column({ name: 'motivo', type: 'text' })
  motivo: string;

  @Column({ name: 'url_evidencia', type: 'varchar', length: 2048 })
  urlEvidencia: string;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'fecha_fin', type: 'date' })
  fechaFin: string;

  @Column({
    name: 'estado',
    type: 'varchar',
    length: 12,
    default: EstadoPermiso.PENDIENTE,
  })
  estado: EstadoPermiso;

  @Column({ name: 'id_usuario_tutor', type: 'int' })
  idUsuarioTutor: number;

  @Column({ name: 'id_usuario_administrador', type: 'int', nullable: true })
  idUsuarioAdministrador: number | null;

  @Column({ name: 'motivo_rechazo', type: 'text', nullable: true })
  motivoRechazo: string | null;

  @Column({ name: 'fecha_resolucion', type: 'date', nullable: true })
  fechaResolucion: string | null;

  @ManyToOne(() => Tutor, (tutor) => tutor.permisos, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_tutor' })
  tutor: Tutor;

  @ManyToOne(() => Administrador, (administrador) => administrador.permisos, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_administrador' })
  administrador: Administrador | null;

  @OneToMany(() => Asistencia, (asistencia) => asistencia.permiso)
  asistencias: Asistencia[];
}
