import { Award } from 'lucide-react';
import MarqueeManager from '../../components/admin/MarqueeManager';

export default function AdminSponsors() {
  return (
    <MarqueeManager
      title="Patrocinadores"
      singular="Patrocinador"
      plural="Patrocinadores"
      icon={Award}
      presets={['PARTNER', 'SERVIDOR', 'ANTI-DDOS', 'HOSTING', 'VPS & DEDICATED']}
      defaultTag="PARTNER"
      namePlaceholder="Ej: Welin"
      subPlaceholder="Ej: Hosting"
      field="sponsors"
    />
  );
}
