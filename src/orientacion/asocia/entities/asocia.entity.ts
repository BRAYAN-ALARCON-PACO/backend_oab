import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Carrera } from '../../carrera/entities/carrera.entity';
import { Dimension } from '../../dimension/entities/dimension.entity';

@Entity('asocia')
export class Asocia {
  @PrimaryColumn({ name: 'id_dimension', type: 'int' })
  idDimension: number;

  @PrimaryColumn({ name: 'id_carrera', type: 'int' })
  idCarrera: number;

  @Column({ name: 'peso', type: 'smallint' })
  peso: number;

  @ManyToOne(() => Dimension, (dimension) => dimension.asocias, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_dimension' })
  dimension: Dimension;

  @ManyToOne(() => Carrera, (carrera) => carrera.asocias, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_carrera' })
  carrera: Carrera;
}
