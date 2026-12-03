import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Estudiante } from '../../estudiante/entities/estudiante.entity';
import { Tutor } from '../../tutor/entities/tutor.entity';

@Entity('supervisa')
export class Supervisa {
  @PrimaryColumn({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @PrimaryColumn({ name: 'id_usuario_tutor', type: 'int' })
  idUsuarioTutor: number;

  @ManyToOne(() => Estudiante, (estudiante) => estudiante.supervisas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;

  @ManyToOne(() => Tutor, (tutor) => tutor.supervisas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_tutor' })
  tutor: Tutor;

  @Column({ name: 'parentesco', length: 80 })
  parentesco: string;

  @Column({ name: 'es_principal', default: false })
  esPrincipal: boolean;
}