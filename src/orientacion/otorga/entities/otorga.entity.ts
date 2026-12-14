import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { Dimension } from '../../dimension/entities/dimension.entity';

@Entity('otorga')
export class Otorga {
  @PrimaryColumn({ name: 'id_dimension', type: 'int' })
  idDimension: number;

  @PrimaryColumn({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @Column({ name: 'peso', type: 'smallint' })
  peso: number;

  @ManyToOne(() => Dimension, (dimension) => dimension.otorgas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_dimension' })
  dimension: Dimension;

  @ManyToOne(() => Materia, (materia) => materia.otorgas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;
}
