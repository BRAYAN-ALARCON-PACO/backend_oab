import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { Pregunta } from '../../pregunta/entities/pregunta.entity';

@Entity('respuesta')
@Unique('uq_respuesta_pregunta_estudiante', [
  'idPregunta',
  'idUsuarioEstudiante',
])
export class Respuesta {
  @PrimaryGeneratedColumn({ name: 'id_respuesta' })
  idRespuesta: number;

  @Column({ name: 'valor', type: 'smallint' })
  valor: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'texto', type: 'text', nullable: true })
  texto: string | null;

  @Column({ name: 'id_pregunta', type: 'int' })
  idPregunta: number;

  @Column({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @ManyToOne(() => Pregunta, (pregunta) => pregunta.respuestas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_pregunta' })
  pregunta: Pregunta;

  @ManyToOne(() => Estudiante, (estudiante) => estudiante.respuestas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;
}
