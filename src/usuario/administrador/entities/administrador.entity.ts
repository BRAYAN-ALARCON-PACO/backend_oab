import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import { Anuncio } from '../../../aviso/anuncio/entities/anuncio.entity';
import { Permiso } from '../../../comunicacion/permiso/entities/permiso.entity';
import { InformeVocacional } from '../../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { CargoAdministrador } from '../../../common/enums/cargo-administrador.enum';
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

  @Column({
    name: 'cargo',
    type: 'enum',
    enum: CargoAdministrador,
    enumName: 'administrador_cargo_enum',
  })
  cargo: CargoAdministrador;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => Permiso, (permiso) => permiso.administrador)
  permisos: Permiso[];

  @OneToMany(() => Anuncio, (anuncio) => anuncio.administrador)
  anuncios: Anuncio[];

  @OneToMany(() => InformeVocacional, (informe) => informe.administrador)
  informesVocacionales: InformeVocacional[];
}
