import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Setting } from './entities/setting.entity';
import { SiteFile } from './entities/site-file.entity';
import { WebhooksConfig } from './dto/update-webhooks.dto';
import { SiteSettings, UpdateSiteSettingsDto } from './dto/site-settings.dto';

const WEBHOOK_KEYS = [
  'webhook_users',
  'webhook_licenses',
  'webhook_purchases',
  'webhook_purchases_detailed',
  'webhook_coupons',
] as const;

const MUSIC_FILE = 'music';
const SITE_KEYS = ['site_sponsors', 'site_promos', 'site_activation_video', 'site_music_url'];

function parseList(value?: string | null): any[] {
  try {
    const list = JSON.parse(value || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting) private repo: Repository<Setting>,
    @InjectRepository(SiteFile) private fileRepo: Repository<SiteFile>,
  ) {}

  async get(key: string): Promise<string | null> {
    const setting = await this.repo.findOne({ where: { key } });
    return setting?.value ?? null;
  }

  async set(key: string, value: string | null): Promise<Setting> {
    let setting = await this.repo.findOne({ where: { key } });
    if (setting) {
      setting.value = value;
    } else {
      setting = this.repo.create({ key, value });
    }
    return this.repo.save(setting);
  }

  async getWebhooks(): Promise<WebhooksConfig> {
    const settings = await this.repo.find({
      where: { key: In([...WEBHOOK_KEYS]) },
    });

    const result: WebhooksConfig = {
      webhook_users: null,
      webhook_licenses: null,
      webhook_purchases: null,
      webhook_purchases_detailed: null,
      webhook_coupons: null,
    };

    for (const setting of settings) {
      if (WEBHOOK_KEYS.includes(setting.key as any)) {
        result[setting.key as keyof WebhooksConfig] = setting.value;
      }
    }

    return result;
  }

  async updateWebhooks(webhooks: Partial<WebhooksConfig>): Promise<WebhooksConfig> {
    for (const [key, value] of Object.entries(webhooks)) {
      if (WEBHOOK_KEYS.includes(key as any)) {
        await this.set(key, value || null);
      }
    }
    return this.getWebhooks();
  }

  async getWebhookUrl(key: keyof WebhooksConfig): Promise<string | null> {
    return this.get(key);
  }

  /** Lo que ve cualquier visitante: nada de aquí es secreto. */
  async getSite(): Promise<SiteSettings> {
    const [settings, file] = await Promise.all([
      this.repo.find({ where: { key: In(SITE_KEYS) } }),
      this.fileRepo.findOne({ where: { key: MUSIC_FILE } }), // sin `data` (select: false)
    ]);
    const values = new Map(settings.map((s) => [s.key, s.value]));
    const musicUrl = values.get('site_music_url') || '';

    return {
      sponsors: parseList(values.get('site_sponsors')),
      promos: parseList(values.get('site_promos')),
      activation_video: values.get('site_activation_video') || '',
      music: file
        ? { type: 'file', url: `/settings/music-file?v=${new Date(file.updated_at).getTime()}`, file_name: file.file_name }
        : { type: musicUrl ? 'url' : 'none', url: musicUrl, file_name: '' },
    };
  }

  async updateSite(dto: UpdateSiteSettingsDto): Promise<SiteSettings> {
    if (dto.sponsors) await this.set('site_sponsors', JSON.stringify(dto.sponsors));
    if (dto.promos) await this.set('site_promos', JSON.stringify(dto.promos));
    if (dto.activation_video !== undefined) await this.set('site_activation_video', dto.activation_video || null);
    if (dto.music_url !== undefined) {
      await this.set('site_music_url', dto.music_url || null);
      await this.fileRepo.delete({ key: MUSIC_FILE }); // un enlace nuevo (o quitar la música) sustituye al archivo
    }
    return this.getSite();
  }

  async saveMusicFile(file: { originalname: string; mimetype: string; buffer: Buffer }): Promise<SiteSettings> {
    await this.fileRepo.save({
      key: MUSIC_FILE,
      // multer entrega el nombre en latin1
      file_name: Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 255),
      mime: file.mimetype,
      data: file.buffer,
      updated_at: new Date(),
    });
    await this.set('site_music_url', null);
    return this.getSite();
  }

  async getMusicFile(): Promise<SiteFile | null> {
    return this.fileRepo.findOne({ where: { key: MUSIC_FILE }, select: { key: true, mime: true, data: true } });
  }
}
