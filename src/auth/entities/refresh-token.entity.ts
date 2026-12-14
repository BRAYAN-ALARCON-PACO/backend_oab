import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('refresh_token')
@Index('UQ_refresh_token_jti', ['jti'], { unique: true })
@Index('IDX_refresh_token_usuario_revoked', ['idUsuario', 'revokedAt'])
export class RefreshToken {
  @PrimaryGeneratedColumn({ name: 'id_refresh_token' })
  idRefreshToken: number;

  @Column({ name: 'jti', type: 'uuid' })
  jti: string;

  @Column({ name: 'id_usuario', type: 'int' })
  idUsuario: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt: Date | null;

  @Column({ name: 'replaced_by_jti', type: 'uuid', nullable: true })
  replacedByJti: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;
}
