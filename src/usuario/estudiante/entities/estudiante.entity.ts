import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Usuario } from '../../entities/usuario.entity';
import { Asistencia } from '../../../comunicacion/asistencia/entities/asistencia.entity';
import { Observacion } from '../../../comunicacion/observacion/entities/observacion.entity';
import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { Supervisa } from '../../supervisa/entities/supervisa.entity';

@Entity('estudiante')
export class Estudiante {
  @PrimaryColumn({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @OneToOne(() => Usuario, (usuario) => usuario.estudiante, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  usuario: Usuario;

  @Column({ name: 'fec_naci', type: 'date' })
  fecNaci: string;

  @Column({ name: 'direccion', length: 255 })
  direccion: string;

  @Column({ name: 'rude', length: 20, unique: true })
  rude: string;

  @OneToMany(() => Supervisa, (supervisa) => supervisa.estudiante)
  supervisas: Supervisa[];

  @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.estudiante)
  inscripciones: Inscripcion[];

  @OneToMany(() => Asistencia, (asistencia) => asistencia.estudiante)
  asistencias: Asistencia[];

  @OneToMany(() => Observacion, (observacion) => observacion.estudiante)
  observaciones: Observacion[];
}
