import { Controller, Get, Patch, Body, Post, Query, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { SettingsService } from './settings.service';
import { UpdateWebhooksDto, WebhooksConfig } from './dto/update-webhooks.dto';
import { SiteSettings, UpdateSiteSettingsDto } from './dto/site-settings.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

const MAX_MUSIC_BYTES = 15 * 1024 * 1024;
const MUSIC_TYPES = /^(audio\/[\w.+-]+|video\/(mp4|webm|ogg))$/i;

@ApiTags('Admin Settings')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('JWT')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('webhooks')
  @ApiOperation({ summary: 'Get all Discord webhooks configuration' })
  async getWebhooks(): Promise<WebhooksConfig> {
    return this.settingsService.getWebhooks();
  }

  @Patch('webhooks')
  @ApiOperation({ summary: 'Update Discord webhooks configuration' })
  async updateWebhooks(@Body() dto: UpdateWebhooksDto): Promise<WebhooksConfig> {
    return this.settingsService.updateWebhooks(dto);
  }

  @Patch('site')
  @ApiOperation({ summary: 'Actualizar patrocinadores, promociones, video o enlace de música' })
  async updateSite(@Body() dto: UpdateSiteSettingsDto): Promise<SiteSettings> {
    return this.settingsService.updateSite(dto);
  }

  @Post('music-file')
  @ApiOperation({ summary: 'Subir la música de inicio (máx. 15 MB)' })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_MUSIC_BYTES, files: 1 } }))
  async uploadMusic(@UploadedFile() file?: { originalname: string; mimetype: string; buffer: Buffer }): Promise<SiteSettings> {
    if (!file) throw new BadRequestException('Falta el archivo');
    if (!MUSIC_TYPES.test(file.mimetype)) throw new BadRequestException('El archivo debe ser audio o video (MP3, MP4, WAV, OGG)');
    return this.settingsService.saveMusicFile(file);
  }

  @Post('webhooks/test')
  @ApiOperation({ summary: 'Test a Discord webhook' })
  async testWebhook(@Query('type') type: string): Promise<{ success: boolean; message: string }> {
    const validTypes = ['users', 'licenses', 'purchases', 'purchases_detailed', 'coupons'];
    if (!validTypes.includes(type)) {
      throw new BadRequestException('Invalid webhook type');
    }

    const key = `webhook_${type}` as keyof WebhooksConfig;
    const url = await this.settingsService.getWebhookUrl(key);

    if (!url) {
      return { success: false, message: 'Webhook URL not configured' };
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [{
            title: '🧪 Test de Webhook',
            description: `Este es un mensaje de prueba para el webhook de **${type}**.`,
            color: 0x3498db,
            footer: { text: 'DisenosElite' },
            timestamp: new Date().toISOString(),
          }],
        }),
      });

      if (!response.ok) {
        return { success: false, message: `Discord returned status ${response.status}` };
      }

      return { success: true, message: 'Webhook test sent successfully' };
    } catch (error) {
      return { success: false, message: `Failed to send webhook: ${error.message}` };
    }
  }
}
