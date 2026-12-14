import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Dimension } from '../../dimension/entities/dimension.entity';

@Entity('apoya')
export class Apoya {
  @PrimaryColumn({ name: 'id_dimension_hexaco', type: 'int' })
  idDimensionHexaco: number;

  @PrimaryColumn({ name: 'id_dimension_riasec', type: 'int' })
  idDimensionRiasec: number;

  @Column({ name: 'peso', type: 'smallint' })
  peso: number;

  @ManyToOne(() => Dimension, (dimension) => dimension.apoyasComoHexaco, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_dimension_hexaco' })
  dimensionHexaco: Dimension;

  @ManyToOne(() => Dimension, (dimension) => dimension.apoyasComoRiasec, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_dimension_riasec' })
  dimensionRiasec: Dimension;
}
