import { Controller, Get, NotFoundException, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../../common/decorators/public.decorator';
import { SkipTransform } from '../../common/decorators/skip-transform.decorator';
import { SettingsService } from './settings.service';

@ApiTags('Site')
@Controller('settings')
@Public()
export class PublicSettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('site')
  @ApiOperation({ summary: 'Patrocinadores, promociones, música y video de la web' })
  async getSite() {
    return this.settingsService.getSite();
  }

  @Get('music-file')
  @SkipTransform()
  @ApiOperation({ summary: 'Archivo de la música de inicio' })
  async getMusicFile(@Res() res: Response) {
    const file = await this.settingsService.getMusicFile();
    if (!file) throw new NotFoundException('No hay música subida');
    res.set({
      'Content-Type': file.mime,
      'Content-Length': String(file.data.length),
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(file.data);
  }
}
