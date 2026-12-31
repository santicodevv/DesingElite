import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

/** Archivos pequeños de la web (música de inicio). Van en la base de datos porque el disco de Railway se borra en cada despliegue. */
@Entity('site_files')
export class SiteFile {
  @PrimaryColumn({ type: 'varchar', length: 50 }) key: string;
  @Column({ name: 'file_name', type: 'varchar', length: 255 }) file_name: string;
  @Column({ type: 'varchar', length: 100 }) mime: string;
  @Column({ type: 'bytea', select: false }) data: Buffer;
  @UpdateDateColumn({ name: 'updated_at' }) updated_at: Date;
}
