import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Evaluacion } from '../../evaluacion/entities/evaluacion.entity';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../../estructura/trimestre/entities/trimestre.entity';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { Categoria } from '../../categoria/entities/categoria.entity';
import { PrioridadActividad } from '../enums/prioridad-actividad.enum';

@Entity('actividad')
export class Actividad {
  @PrimaryGeneratedColumn({ name: 'id_actividad' })
  idActividad: number;

  @Column({ name: 'descripcion', type: 'text' })
  descripcion: string;

  @Column({ name: 'prioridad', type: 'varchar', length: 10 })
  prioridad: PrioridadActividad;

  @Column({
    name: 'puntaje_max',
    type: 'decimal',
    precision: 6,
    scale: 2,
  })
  puntajeMax: string;

  @Column({
    name: 'peso_porcentaje',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  pesoPorcentaje: string;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @Column({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @Column({ name: 'id_trimestre', type: 'int' })
  idTrimestre: number;

  @Column({ name: 'id_categoria', type: 'int' })
  idCategoria: number;

  @Column({ name: 'id_grado', type: 'int' })
  idGrado: number;

  @Column({ name: 'id_paralelo', type: 'int' })
  idParalelo: number;

  @ManyToOne(() => Materia, (materia) => materia.actividades, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;

  @ManyToOne(() => Docente, (docente) => docente.actividades, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;

  @ManyToOne(() => Trimestre, (trimestre) => trimestre.actividades, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_trimestre' })
  trimestre: Trimestre;

  @ManyToOne(() => Categoria, (categoria) => categoria.actividades, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_categoria' })
  categoria: Categoria;

  @ManyToOne(() => Paralelo, (paralelo) => paralelo.actividades, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn([
    { name: 'id_grado', referencedColumnName: 'idGrado' },
    { name: 'id_paralelo', referencedColumnName: 'idParalelo' },
  ])
  paralelo: Paralelo;

  @OneToMany(() => Evaluacion, (evaluacion) => evaluacion.actividad)
  evaluaciones: Evaluacion[];
}
