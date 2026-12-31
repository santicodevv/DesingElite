import { Sparkles } from 'lucide-react';
import MarqueeManager from '../../components/admin/MarqueeManager';

export default function AdminPromos() {
  return (
    <MarqueeManager
      title="Promoción"
      singular="Promoción"
      plural="Promociones"
      icon={Sparkles}
      presets={['BIENVENIDA', 'AHORRA 30%', 'EXCLUSIVO', 'SIN COSTO', '24/7', 'OFERTA']}
      defaultTag="EXCLUSIVO"
      defaultHref="/shop"
      namePlaceholder="Ej: Pack"
      subPlaceholder="Ej: Full Server"
      field="promos"
    />
  );
}
