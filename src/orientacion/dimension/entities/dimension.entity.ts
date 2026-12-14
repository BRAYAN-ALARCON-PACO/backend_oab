import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Apoya } from '../../apoya/entities/apoya.entity';
import { Asocia } from '../../asocia/entities/asocia.entity';
import { Otorga } from '../../otorga/entities/otorga.entity';
import { Pregunta } from '../../pregunta/entities/pregunta.entity';
import { Test } from '../../test/entities/test.entity';

@Entity('dimension')
@Unique('uq_dimension_test_codigo', ['idTest', 'codigo'])
export class Dimension {
  @PrimaryGeneratedColumn({ name: 'id_dimension' })
  idDimension: number;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'codigo', type: 'varchar', length: 30 })
  codigo: string;

  @Column({ name: 'nombre', length: 150 })
  nombre: string;

  @Column({ name: 'id_test', type: 'int' })
  idTest: number;

  @ManyToOne(() => Test, (test) => test.dimensiones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_test' })
  test: Test;

  @OneToMany(() => Pregunta, (pregunta) => pregunta.dimension)
  preguntas: Pregunta[];

  @OneToMany(() => Otorga, (otorga) => otorga.dimension)
  otorgas: Otorga[];

  @OneToMany(() => Asocia, (asocia) => asocia.dimension)
  asocias: Asocia[];

  @OneToMany(() => Apoya, (apoya) => apoya.dimensionHexaco)
  apoyasComoHexaco: Apoya[];

  @OneToMany(() => Apoya, (apoya) => apoya.dimensionRiasec)
  apoyasComoRiasec: Apoya[];
}
