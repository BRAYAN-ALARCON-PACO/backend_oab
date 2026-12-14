import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('rol')
export class Rol {
  @PrimaryGeneratedColumn({ name: 'id_rol' })
  idRol: number;

  @Column({ name: 'nombre', length: 50, unique: true })
  nombre: string;

  @Column({ name: 'activo', default: true })
  activo: boolean;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @CreateDateColumn({ name: 'fecha_creacion', type: 'timestamptz' })
  fechaCreacion: Date;

  @OneToMany(() => Usuario, (usuario) => usuario.rol)
  usuario: Usuario[];
}
