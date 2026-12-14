import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { Permiso } from '../../permiso/entities/permiso.entity';
import { EstadoAsistencia } from '../enums/estado-asistencia.enum';

@Entity('asistencia')
export class Asistencia {
  @PrimaryGeneratedColumn({ name: 'id_asistencia' })
  idAsistencia: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'estado', type: 'varchar', length: 12 })
  estado: EstadoAsistencia;

  @Column({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @Column({ name: 'id_permiso', type: 'int', nullable: true })
  idPermiso: number | null;

  @ManyToOne(() => Estudiante, (estudiante) => estudiante.asistencias, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;

  @ManyToOne(() => Permiso, (permiso) => permiso.asistencias, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_permiso' })
  permiso: Permiso | null;
}
