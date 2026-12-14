import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Asocia } from '../../asocia/entities/asocia.entity';

@Entity('carrera')
export class Carrera {
  @PrimaryGeneratedColumn({ name: 'id_carrera' })
  idCarrera: number;

  @Column({ name: 'nombre', length: 150 })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => Asocia, (asocia) => asocia.carrera)
  asocias: Asocia[];
}
