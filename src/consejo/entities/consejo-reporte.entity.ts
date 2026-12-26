import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { ConsejoDetalle } from './consejo-detalle.entity';

@Entity('consejo_reporte')
export class ConsejoReporte {
  @PrimaryGeneratedColumn({ name: 'id_consejo_reporte' })
  idConsejoReporte: number;

  @Column({ name: 'fecha_generacion', type: 'date' })
  fechaGeneracion: string;

  @Column({ name: 'gestion', type: 'smallint' })
  gestion: number;

  @Column({ name: 'visible_docentes', default: true })
  visibleDocentes: boolean;

  @Column({ name: 'id_trimestre', type: 'int' })
  idTrimestre: number;

  @Column({ name: 'id_usuario_administrador', type: 'int' })
  idUsuarioAdministrador: number;

  @Column({ name: 'oculto_at', type: 'timestamptz', nullable: true })
  ocultoAt: Date | null;

  @ManyToOne(() => Trimestre, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_trimestre' })
  trimestre: Trimestre;

  @ManyToOne(() => Administrador, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_usuario_administrador' })
  administrador: Administrador;

  @OneToMany(() => ConsejoDetalle, (detalle) => detalle.reporte)
  detalles: ConsejoDetalle[];
}
