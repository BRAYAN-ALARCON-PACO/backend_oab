import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Dicta } from '../../dicta/entities/dicta.entity';

@Entity('dia')
export class Dia {
  @PrimaryGeneratedColumn({ name: 'id_dia' })
  idDia: number;

  @Column({ name: 'nombre', length: 30, unique: true })
  nombre: string;

  @OneToMany(() => Dicta, (dicta) => dicta.dia)
  dictas: Dicta[];
}
