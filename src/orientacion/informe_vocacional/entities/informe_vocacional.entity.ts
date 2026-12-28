import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
import { Psicologo } from '../../../usuario/psicologo/entities/psicologo.entity';
import { EstadoInformeVocacional } from '../enums/estado-informe-vocacional.enum';

@Entity('informe_vocacional')
export class InformeVocacional {
  @PrimaryGeneratedColumn({ name: 'id_informe' })
  idInforme: number;

  @Column({ name: 'fecha', type: 'date' })
  fecha: string;

  @Column({
    name: 'estado',
    type: 'varchar',
    length: 12,
    default: EstadoInformeVocacional.EN_REVISION,
  })
  estado: EstadoInformeVocacional;

  @Column({ name: 'resultados', type: 'text' })
  resultados: string;

  @Column({ name: 'contenido', type: 'text' })
  contenido: string;

  @Column({ name: 'url_pdf', type: 'varchar', length: 2048, nullable: true })
  urlPdf: string | null;

  @Column({ name: 'fecha_aprobacion', type: 'date', nullable: true })
  fechaAprobacion: string | null;

  @Column({ name: 'id_usuario_estudiante', type: 'int' })
  idUsuarioEstudiante: number;

  @Column({ name: 'id_usuario_psicologo', type: 'int', nullable: true })
  idUsuarioPsicologo: number | null;

  @ManyToOne(
    () => Estudiante,
    (estudiante) => estudiante.informesVocacionales,
    {
      nullable: false,
      onDelete: 'RESTRICT',
    },
  )
  @JoinColumn({ name: 'id_usuario_estudiante' })
  estudiante: Estudiante;

  @ManyToOne(() => Psicologo, (psicologo) => psicologo.informesVocacionales, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'id_usuario_psicologo' })
  psicologo: Psicologo | null;
}
