export type CartKind = 'product' | 'plan';

/** Los planes y los productos tienen ids independientes: un artículo se identifica por `kind` + `id`. */
export interface CartItem {
  kind: CartKind;
  id: number;
  name: string;
  price: number;
  image?: string;
}

export type AddResult = 'added' | 'duplicate' | 'plan-limit';

interface CatalogEntry {
  id: number | string;
  name: string;
  price: number | string;
  image?: string;
  _isPlan?: boolean;
}

const KEY = 'welin_cart';

export const cartKey = (item: { kind: CartKind; id: number }) => `${item.kind}-${item.id}`;

export const kindOf = (entry: { _isPlan?: boolean }): CartKind => (entry._isPlan ? 'plan' : 'product');

// Los carritos antiguos no guardaban `kind`, pero sí el id tal como lo da la API:
// texto en los productos (bigint en Postgres) y número en los planes (int).
function normalize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const items: CartItem[] = [];
  for (const entry of raw) {
    const id = Number(entry?.id);
    if (!Number.isInteger(id) || id < 1) continue;
    const kind: CartKind =
      entry.kind === 'plan' || entry.kind === 'product'
        ? entry.kind
        : typeof entry.id === 'string' ? 'product' : 'plan';
    const item: CartItem = { kind, id, name: String(entry.name ?? ''), price: Number(entry.price) || 0, image: entry.image };
    if (seen.has(cartKey(item))) continue;
    seen.add(cartKey(item));
    items.push(item);
  }
  return items;
}

export const CartManager = {
  get(): CartItem[] {
    try {
      return normalize(JSON.parse(localStorage.getItem(KEY) || '[]'));
    } catch {
      return [];
    }
  },
  save(items: CartItem[]) {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('cart-updated'));
  },
  add(item: CartItem): AddResult {
    const items = this.get();
    const next = { ...item, id: Number(item.id) };
    if (items.some((i) => cartKey(i) === cartKey(next))) return 'duplicate';
    if (next.kind === 'plan' && items.some((i) => i.kind === 'plan')) return 'plan-limit';
    this.save([...items, next]);
    return 'added';
  },
  remove(item: { kind: CartKind; id: number }) {
    this.save(this.get().filter((i) => cartKey(i) !== cartKey(item)));
  },
  /** Actualiza nombre y precio con el catálogo y descarta lo que ya no está a la venta. No emite evento. */
  sync(catalog: CatalogEntry[]): CartItem[] {
    const byKey = new Map(catalog.map((p) => [cartKey({ kind: kindOf(p), id: Number(p.id) }), p]));
    const items = this.get().flatMap((item) => {
      const entry = byKey.get(cartKey(item));
      return entry ? [{ ...item, name: entry.name, price: Number(entry.price), image: entry.image }] : [];
    });
    localStorage.setItem(KEY, JSON.stringify(items));
    return items;
  },
  clear() {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event('cart-updated'));
  },
  count() {
    return this.get().length;
  },
};

/** La API admite un solo plan por orden. */
export const hasTooManyPlans = (items: CartItem[]) => items.filter((i) => i.kind === 'plan').length > 1;

/** Separa el carrito en los campos `items` y `plan` de POST /payments/create-order. */
export function toOrderPayload(items: CartItem[]) {
  const plan = items.find((i) => i.kind === 'plan');
  return {
    items: items.filter((i) => i.kind === 'product').map((i) => ({ product_id: i.id, quantity: 1 })),
    plan: plan ? { plan_id: plan.id } : undefined,
  };
}
