import { Exclude } from 'class-transformer';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Notificacion } from '../../aviso/notificacion/entities/notificacion.entity';
import { LogActividad } from '../../log-actividad/entities/log-actividad.entity';
import { Rol } from '../../rol/entities/rol.entity';
import { Administrador } from '../administrador/entities/administrador.entity';
import { Docente } from '../docente/entities/docente.entity';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { Psicologo } from '../psicologo/entities/psicologo.entity';

@Entity('usuario')
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'id_usuario' })
  idUsuario: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({ name: 'paterno', length: 100 })
  paterno: string;

  @Column({ name: 'materno', type: 'varchar', length: 100, nullable: true })
  materno: string | null;

  @Column({ name: 'username', length: 50, unique: true })
  username: string;

  @Exclude()
  @Column({ name: 'password', length: 255, select: false })
  password: string;

  @Column({ name: 'ci', length: 20, unique: true })
  ci: string;

  @Column({ name: 'cambio_pswd', default: true })
  cambioPswd: boolean;

  @Column({ name: 'estado', default: true })
  estado: boolean;

  @ManyToOne(() => Rol, { nullable: false })
  @JoinColumn({ name: 'id_rol' })
  rol: Rol;

  @OneToOne(() => Administrador, (administrador) => administrador.usuario)
  administrador?: Administrador | null;

  @OneToOne(() => Docente, (docente) => docente.usuario)
  docente?: Docente | null;

  @OneToOne(() => Estudiante, (estudiante) => estudiante.usuario)
  estudiante?: Estudiante | null;

  @OneToOne(() => Tutor, (tutor) => tutor.usuario)
  tutor?: Tutor | null;

  @OneToOne(() => Psicologo, (psicologo) => psicologo.usuario)
  psicologo?: Psicologo | null;

  @OneToMany(() => LogActividad, (log) => log.usuario)
  logsActividad: LogActividad[];

  @OneToMany(() => Notificacion, (notificacion) => notificacion.usuario)
  notificaciones: Notificacion[];
}
