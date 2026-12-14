import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';

@Entity('alerta')
export class Alerta {
  @PrimaryGeneratedColumn({ name: 'id_alerta' })
  idAlerta: number;

  @Column({ name: 'nivel', type: 'smallint' })
  nivel: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'estado', default: true })
  estado: boolean;

  @Column({ name: 'motivo', type: 'text' })
  motivo: string;

  @Column({ name: 'id_inscripcion', type: 'int' })
  idInscripcion: number;

  @ManyToOne(() => Inscripcion, (inscripcion) => inscripcion.alertas, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_inscripcion' })
  inscripcion: Inscripcion;
}
