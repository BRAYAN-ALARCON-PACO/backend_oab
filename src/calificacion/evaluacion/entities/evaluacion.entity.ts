import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { Actividad } from '../../actividad/entities/actividad.entity';

@Entity('evaluacion')
@Unique('uq_evaluacion_inscripcion_actividad', [
  'idInscripcion',
  'idActividad',
])
export class Evaluacion {
  @PrimaryGeneratedColumn({ name: 'id_evaluacion' })
  idEvaluacion: number;

  @Column({
    name: 'nota',
    type: 'decimal',
    precision: 6,
    scale: 2,
  })
  nota: string;

  @Column({ name: 'id_inscripcion', type: 'int' })
  idInscripcion: number;

  @Column({ name: 'id_actividad', type: 'int' })
  idActividad: number;

  @ManyToOne(() => Inscripcion, (inscripcion) => inscripcion.evaluaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_inscripcion' })
  inscripcion: Inscripcion;

  @ManyToOne(() => Actividad, (actividad) => actividad.evaluaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_actividad' })
  actividad: Actividad;
}