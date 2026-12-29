export const CartManager = {
  key: 'welin_cart',
  get(): { id: number; name: string; price: number; image?: string }[] {
    try {
      return JSON.parse(localStorage.getItem(this.key) || '[]');
    } catch {
      return [];
    }
  },
  save(items: { id: number; name: string; price: number; image?: string }[]) {
    localStorage.setItem(this.key, JSON.stringify(items));
    window.dispatchEvent(new Event('cart-updated'));
  },
  add(product: { id: number; name: string; price: number; image?: string }) {
    const items = this.get();
    if (!items.find((i) => i.id === product.id)) {
      items.push(product);
      this.save(items);
    }
  },
  remove(id: number) {
    const items = this.get().filter((i) => i.id !== id);
    this.save(items);
  },
  clear() {
    localStorage.removeItem(this.key);
    window.dispatchEvent(new Event('cart-updated'));
  },
  count() {
    return this.get().length;
  },
};
