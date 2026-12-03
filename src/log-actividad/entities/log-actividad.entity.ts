import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AccionLog } from '../../common/enums/accion-log.enum';

@Entity('log_actividad')
@Index('idx_log_actividad_usuario', ['idUsuario'])
export class LogActividad {
  @PrimaryGeneratedColumn({ name: 'id_log_actividad' })
  idLogActividad: number;

  @Column({ name: 'accion', type: 'varchar', length: 50 })
  accion: AccionLog;

  @Column({ name: 'detalle', type: 'text', nullable: true })
  detalle: string | null;

  @CreateDateColumn({ name: 'fecha', type: 'timestamptz' })
  fecha: Date;

  @Column({ name: 'id_usuario', type: 'int' })
  idUsuario: number;
}
