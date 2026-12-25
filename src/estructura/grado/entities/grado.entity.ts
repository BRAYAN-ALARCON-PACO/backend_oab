import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Nivel } from '../../nivel/entities/nivel.entity';
import { Paralelo } from '../../paralelo/entities/paralelo.entity';

@Entity('grado')
export class Grado {
  @PrimaryGeneratedColumn({ name: 'id_grado' })
  idGrado: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'numero', type: 'smallint' })
  numero: number;

  @Column({ name: 'id_nivel', type: 'int' })
  idNivel: number;

  @Column({ name: 'activo', default: true })
  activo: boolean;

  @ManyToOne(() => Nivel, (nivel) => nivel.grados, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_nivel' })
  nivel: Nivel;

  @OneToMany(() => Paralelo, (paralelo) => paralelo.grado)
  paralelos: Paralelo[];
}
