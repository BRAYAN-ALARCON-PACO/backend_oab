import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../../usuario/entities/usuario.entity';
import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

@Entity('notificacion')
@Index('IDX_notificacion_usuario_leida_id', [
  'idUsuario',
  'esLeida',
  'idNotificacion',
])
export class Notificacion {
  @PrimaryGeneratedColumn({ name: 'id_notificacion' })
  idNotificacion: number;

  @Column({ name: 'tipo', type: 'varchar', length: 30 })
  tipo: TipoNotificacion;

  @Column({ name: 'titulo', length: 150 })
  titulo: string;

  @Column({
    name: 'fecha',
    type: 'date',
    default: () => 'CURRENT_DATE',
  })
  fecha: string;

  @Column({ name: 'mensaje', type: 'text' })
  mensaje: string;

  @Column({ name: 'es_leida', default: false })
  esLeida: boolean;

  @Column({ name: 'id_referencia', type: 'int', nullable: true })
  idReferencia: number | null;

  @Column({ name: 'id_usuario', type: 'int' })
  idUsuario: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.notificaciones, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;
}
