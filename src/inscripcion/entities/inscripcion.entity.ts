import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Evaluacion } from '../../calificacion/evaluacion/entities/evaluacion.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { EstadoInscripcion } from '../enums/estado-inscripcion.enum';

@Entity('inscripcion')
export class Inscripcion {
  @PrimaryGeneratedColumn({ name: 'id_inscripcion' })
  idInscripcion: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoInscripcion,
    enumName: 'inscripcion_estado_enum',
    default: EstadoInscripcion.ACTIVA,
  })
  estado: EstadoInscripcion;

  @Column({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @Column({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @Column({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @ManyToOne(() => Estudiante, (estudiante) => estudiante.inscripciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;

  @ManyToOne(() => Paralelo, (paralelo) => paralelo.inscripciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn([
    { name: 'id_grado', referencedColumnName: 'idGrado' },
    { name: 'id_paralelo', referencedColumnName: 'idParalelo' },
  ])
  paralelo: Paralelo;

  @OneToMany(() => Evaluacion, (evaluacion) => evaluacion.inscripcion)
  evaluaciones: Evaluacion[];

  @OneToMany(() => Alerta, (alerta) => alerta.inscripcion)
  alertas: Alerta[];

  @OneToMany(() => Citacion, (citacion) => citacion.inscripcion)
  citaciones: Citacion[];
}
