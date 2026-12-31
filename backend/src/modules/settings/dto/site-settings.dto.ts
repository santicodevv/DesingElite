import { ArrayMaxSize, IsArray, IsNumber, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/** Enlace web, ruta interna o "#". Deja fuera javascript: y similares. */
const LINK = /^(https?:\/\/\S+|\/(?!\/)\S*|#)$/i;
const URL_OR_EMPTY = /^(https?:\/\/\S+)?$/i;

export class MarqueeItemDto {
  @ApiProperty() @IsNumber() id: number;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(40) tag: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(80) name: string;
  @ApiProperty() @IsString() @MaxLength(80) sub: string;
  @ApiProperty() @IsString() @MaxLength(500) @Matches(LINK, { message: 'El enlace debe empezar por https:// o /' }) href: string;
}

export class UpdateSiteSettingsDto {
  @ApiProperty({ required: false, type: [MarqueeItemDto] })
  @IsOptional() @IsArray() @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => MarqueeItemDto)
  sponsors?: MarqueeItemDto[];

  @ApiProperty({ required: false, type: [MarqueeItemDto] })
  @IsOptional() @IsArray() @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => MarqueeItemDto)
  promos?: MarqueeItemDto[];

  @ApiProperty({ required: false, description: 'Vacío = video predeterminado' })
  @IsOptional() @IsString() @MaxLength(500) @Matches(URL_OR_EMPTY, { message: 'El video debe ser un enlace https://' })
  activation_video?: string;

  @ApiProperty({ required: false, description: 'Vacío = sin música' })
  @IsOptional() @IsString() @MaxLength(500) @Matches(URL_OR_EMPTY, { message: 'La música debe ser un enlace https://' })
  music_url?: string;
}

export interface SiteSettings {
  sponsors: MarqueeItemDto[];
  promos: MarqueeItemDto[];
  activation_video: string;
  music: { type: 'none' | 'url' | 'file'; url: string; file_name: string };
}
