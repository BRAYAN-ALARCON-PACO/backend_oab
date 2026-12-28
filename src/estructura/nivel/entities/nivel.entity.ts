import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Anuncio } from '../../../aviso/anuncio/entities/anuncio.entity';
import { Grado } from '../../grado/entities/grado.entity';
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

  @OneToMany(() => Grado, (grado) => grado.nivel)
  grados: Grado[];

  @OneToMany(() => Anuncio, (anuncio) => anuncio.nivel)
  anuncios: Anuncio[];
}
