import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Actividad } from '../../../calificacion/actividad/entities/actividad.entity';

@Entity('trimestre')
export class Trimestre {
  @PrimaryGeneratedColumn({ name: 'id_trimestre' })
  idTrimestre: number;

  @Column({ name: 'fecha_ini', type: 'date' })
  fechaIni: string;

  @Column({ name: 'fecha_fin', type: 'date' })
  fechaFin: string;

  @Column({ name: 'estado', default: false })
  estado: boolean;

  @Column({ name: 'observacion', type: 'text', nullable: true })
  observacion: string | null;

  @Column({ name: 'numero', type: 'smallint' })
  numero: number;

  @OneToMany(() => Actividad, (actividad) => actividad.trimestre)
  actividades: Actividad[];
}
