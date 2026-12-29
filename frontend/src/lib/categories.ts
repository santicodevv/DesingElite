import { Box, Car, CodeXml, Crown, Motorbike, type LucideIcon } from 'lucide-react';

/** Categorías de la tienda, en el orden en que se muestran. `value` es lo que guarda el backend. */
export const CATEGORIES = [
  { value: 'scripts', labelKey: 'cat_scripts', icon: CodeXml },
  { value: 'motorcycles', labelKey: 'cat_motorcycles', icon: Motorbike },
  { value: 'cars', labelKey: 'cat_cars', icon: Car },
  { value: 'models', labelKey: 'cat_models', icon: Box },
  { value: 'plans', labelKey: 'cat_plans', icon: Crown },
] as const satisfies readonly { value: string; labelKey: string; icon: LucideIcon }[];

type CategoryKey = (typeof CATEGORIES)[number]['labelKey'];

export function categoryLabel(value: string | undefined, t: Record<CategoryKey, string>) {
  const category = CATEGORIES.find((c) => c.value === value);
  return category ? t[category.labelKey] : (value ?? '');
}
