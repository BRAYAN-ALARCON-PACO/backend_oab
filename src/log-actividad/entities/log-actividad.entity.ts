import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AccionLog } from '../../common/enums/accion-log.enum';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('log_actividad')
@Index('idx_log_actividad_usuario', ['idUsuario'])
@Index('idx_log_actividad_fecha', ['fecha'])
export class LogActividad {
  @PrimaryGeneratedColumn({ name: 'id_log_actividad' })
  idLogActividad: number;

  @Column({ name: 'accion', type: 'varchar', length: 50 })
  accion: AccionLog;

  @Column({ name: 'detalle', type: 'text', nullable: true })
  detalle: string | null;

  @Column({ name: 'entidad', type: 'varchar', length: 80, nullable: true })
  entidad: string | null;

  @Column({ name: 'id_entidad', type: 'int', nullable: true })
  idEntidad: number | null;

  @CreateDateColumn({ name: 'fecha', type: 'timestamptz' })
  fecha: Date;

  @Column({ name: 'id_usuario', type: 'int' })
  idUsuario: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.logsActividad, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;
}
