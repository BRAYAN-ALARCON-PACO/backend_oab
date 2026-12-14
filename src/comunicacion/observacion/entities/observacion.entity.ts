import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { TipoObservacion } from '../enums/tipo-observacion.enum';

@Entity('observacion')
export class Observacion {
  @PrimaryGeneratedColumn({ name: 'id_observacion' })
  idObservacion: number;

  @Column({ name: 'descripcion', type: 'text' })
  descripcion: string;

  @Column({ name: 'motivo', type: 'text' })
  motivo: string;

  @Column({ name: 'tipo', type: 'varchar', length: 16 })
  tipo: TipoObservacion;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @Column({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @Column({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @ManyToOne(() => Estudiante, (estudiante) => estudiante.observaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;

  @ManyToOne(() => Docente, (docente) => docente.observaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;

  @ManyToOne(() => Materia, (materia) => materia.observaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;
}
