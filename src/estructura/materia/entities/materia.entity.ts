import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Dicta } from '../../../asignacion/dicta/entities/dicta.entity';

@Entity('materia')
export class Materia {
  @PrimaryGeneratedColumn({ name: 'id_materia' })
  idMateria: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'carga_horaria', type: 'smallint' })
  cargaHoraria: number;

  @OneToMany(() => Dicta, (dicta) => dicta.materia)
  dictas: Dicta[];
}