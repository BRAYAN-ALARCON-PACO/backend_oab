import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Respuesta } from '../../respuesta/entities/respuesta.entity';
import { Dimension } from '../../dimension/entities/dimension.entity';

@Entity('pregunta')
@Unique('uq_pregunta_dimension_orden', ['idDimension', 'orden'])
export class Pregunta {
  @PrimaryGeneratedColumn({ name: 'id_pregunta' })
  idPregunta: number;

  @Column({ name: 'enunciado', type: 'text' })
  enunciado: string;

  @Column({ name: 'es_invertida', default: false })
  esInvertida: boolean;

  @Column({ name: 'orden', type: 'smallint' })
  orden: number;

  @Column({ name: 'activa', default: true })
  activa: boolean;

  @Column({ name: 'id_dimension', type: 'int' })
  idDimension: number;

  @ManyToOne(() => Dimension, (dimension) => dimension.preguntas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_dimension' })
  dimension: Dimension;

  @OneToMany(() => Respuesta, (respuesta) => respuesta.pregunta)
  respuestas: Respuesta[];
}
