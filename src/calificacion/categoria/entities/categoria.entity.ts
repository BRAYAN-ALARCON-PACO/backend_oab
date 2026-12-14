import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Actividad } from '../../actividad/entities/actividad.entity';

@Entity('categoria')
export class Categoria {
  @PrimaryGeneratedColumn({ name: 'id_categoria' })
  idCategoria: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({
    name: 'puntaje_max',
    type: 'decimal',
    precision: 6,
    scale: 2,
  })
  puntajeMax: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @OneToMany(() => Actividad, (actividad) => actividad.categoria)
  actividades: Actividad[];
}
