import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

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
}