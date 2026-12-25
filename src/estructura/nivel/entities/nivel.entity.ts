import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Anuncio } from '../../../aviso/anuncio/entities/anuncio.entity';
import { Grado } from '../../grado/entities/grado.entity';
import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';
import { TurnoNivel } from '../enums/turno-nivel.enum';

@Entity('nivel')
export class Nivel {
  @PrimaryGeneratedColumn({ name: 'id_nivel' })
  idNivel: number;

  @Column({ name: 'nombre', length: 100 })
  nombre: string;

  @Column({ name: 'turno', type: 'varchar', length: 10 })
  turno: TurnoNivel;

  @Column({ name: 'autoridad', length: 150 })
  autoridad: string;

  @Column({ name: 'id_usuario_administrador', type: 'int' })
  idUsuarioAdministrador: number;

  @Column({ name: 'activo', default: true })
  activo: boolean;

  @ManyToOne(() => Administrador, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_usuario_administrador' })
  administrador: Administrador;

  @OneToMany(() => Grado, (grado) => grado.nivel)
  grados: Grado[];

  @OneToMany(() => Anuncio, (anuncio) => anuncio.nivel)
  anuncios: Anuncio[];
}
