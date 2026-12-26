import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { ConsejoReporte } from './consejo-reporte.entity';

@Entity('consejo_detalle')
export class ConsejoDetalle {
  @PrimaryGeneratedColumn({ name: 'id_consejo_detalle' })
  idConsejoDetalle: number;

  @Column({ name: 'id_consejo_reporte', type: 'int' })
  idConsejoReporte: number;

  @Column({ name: 'id_inscripcion', type: 'int' })
  idInscripcion: number;

  @Column({ name: 'id_materia', type: 'int' })
  idMateria: number;

  @Column({ name: 'promedio_materia', type: 'numeric', precision: 6, scale: 2 })
  promedioMateria: string;

  @Column({ name: 'id_usuario_docente', type: 'int' })
  idUsuarioDocente: number;

  @ManyToOne(() => ConsejoReporte, (reporte) => reporte.detalles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_consejo_reporte' })
  reporte: ConsejoReporte;

  @ManyToOne(() => Inscripcion, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_inscripcion' })
  inscripcion: Inscripcion;

  @ManyToOne(() => Materia, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_materia' })
  materia: Materia;

  @ManyToOne(() => Docente, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_usuario_docente' })
  docente: Docente;
}
