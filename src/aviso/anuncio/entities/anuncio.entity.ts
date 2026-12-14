import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Nivel } from '../../../estructura/nivel/entities/nivel.entity';
import { Administrador } from '../../../usuario/administrador/entities/administrador.entity';

@Entity('anuncio')
export class Anuncio {
  @PrimaryGeneratedColumn({ name: 'id_anuncio' })
  idAnuncio: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({ name: 'titulo', length: 200 })
  titulo: string;

  @Column({ name: 'hora', type: 'time' })
  hora: string;

  @Column({ name: 'descripcion', type: 'text' })
  descripcion: string;

  @Column({ name: 'url_imagen', type: 'varchar', length: 2048, nullable: true })
  urlImagen: string | null;

  @Column({ name: 'id_usuario_administrador', type: 'int' })
  idUsuarioAdministrador: number;

  @Column({ name: 'id_nivel', type: 'int' })
  idNivel: number;

  @ManyToOne(() => Administrador, (administrador) => administrador.anuncios, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_administrador' })
  administrador: Administrador;

  @ManyToOne(() => Nivel, (nivel) => nivel.anuncios, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_nivel' })
  nivel: Nivel;
}
