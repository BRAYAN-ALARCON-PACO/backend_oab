import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Usuario } from '../../entities/usuario.entity';

@Entity('administrador')
export class Administrador {
  @PrimaryColumn({ name: 'id_usuario_administrador', type: 'int' })
  idUsuarioAdministrador: number;

  @OneToOne(() => Usuario, (usuario) => usuario.administrador, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario_administrador' })
  usuario: Usuario;

  @Column({ name: 'cargo', length: 150 })
  cargo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;
}
