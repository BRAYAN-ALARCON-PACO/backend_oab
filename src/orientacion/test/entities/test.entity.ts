import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Dimension } from '../../dimension/entities/dimension.entity';

@Entity('test')
export class Test {
  @PrimaryGeneratedColumn({ name: 'id_test' })
  idTest: number;

  @Column({ name: 'nombre', length: 150 })
  nombre: string;

  @Column({ name: 'tipo', type: 'varchar', length: 50 })
  tipo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => Dimension, (dimension) => dimension.test)
  dimensiones: Dimension[];
}
