import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../../usuario/entities/usuario.entity';
import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

@Entity('notificacion')
export class Notificacion {
  @PrimaryGeneratedColumn({ name: 'id_notificacion' })
  idNotificacion: number;

  @Column({ name: 'tipo', type: 'varchar', length: 20 })
  tipo: TipoNotificacion;

  @Column({ name: 'titulo', length: 200 })
  titulo: string;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'mensaje', type: 'text' })
  mensaje: string;

  @Column({ name: 'id_usuario', type: 'int' })
  idUsuario: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.notificaciones, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;
}
