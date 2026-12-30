import { isPurchasableStatus } from "../lib/product-status";
import {
  catalogMaxQty,
  catalogProduct,
  catalogProducts,
  catalogSizeInStock,
} from "./catalog";

const KEY = "corpoceleste-cart";
export const LAST_ORDER_KEY = "cc-last-order";

export type CartItem = {
  id: string;
  slug: string;
  title: string;
  price: number;
  size: string;
  qty: number;
  color: string;
  print: string;
};

export type OrderSnapshot = {
  checkoutId: string;
  items: CartItem[];
  shipping: number;
  total: number;
};

function read(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage blocked (private mode / in-app browser) */
  }
  window.dispatchEvent(new Event("cart:change"));
}

/** Drop sold-out / unknown lines and force list prices from the built catalog. */
export function sanitizeCart() {
  const raw = read();
  // Checkout module can run before `#cc-catalog` is hydrated — never wipe the cart then.
  if (!catalogProducts().length) return raw;

  const merged = new Map<string, CartItem>();

  for (const item of raw) {
    const p = catalogProduct(item.id);
    if (!p || !isPurchasableStatus(p.status) || !catalogSizeInStock(p, item.size)) continue;
    const size = p.sizes.includes(item.size) ? item.size : "";
    if (!size || !catalogSizeInStock(p, size)) continue;
    const max = catalogMaxQty(p, size);
    if (max < 1) continue;
    const qty = Math.max(1, Math.min(max, Math.floor(Number(item.qty) || 1)));
    const key = `${p.id}::${size}`;
    const prev = merged.get(key);
    if (prev) {
      prev.qty = Math.min(max, prev.qty + qty);
      continue;
    }
    merged.set(key, {
      id: p.id,
      slug: item.slug || p.id,
      title: p.title,
      price: p.price,
      size,
      qty,
      color: item.color || "",
      print: p.print || item.print || "",
    });
  }

  const next = [...merged.values()];
  const changed = JSON.stringify(raw) !== JSON.stringify(next);
  if (changed) write(next);
  return next;
}

export function getCart() {
  return sanitizeCart();
}

export function count() {
  return getCart().reduce((n, i) => n + i.qty, 0);
}

export function total() {
  return getCart().reduce((n, i) => n + i.price * i.qty, 0);
}

export function addItem(item: Omit<CartItem, "qty" | "price" | "title"> & { qty?: number; price?: number; title?: string }) {
  const p = catalogProduct(item.id);
  if (!p || !isPurchasableStatus(p.status)) return false;
  const size = p.sizes.includes(item.size) ? item.size : p.sizes.find((s) => catalogSizeInStock(p, s));
  if (!size || !catalogSizeInStock(p, size)) return false;

  const max = catalogMaxQty(p, size);
  if (max < 1) return false;

  const items = sanitizeCart();
  const i = items.findIndex((x) => x.id === p.id && x.size === size);
  const qty = Math.max(1, Math.min(max, Math.floor(item.qty ?? 1)));
  if (i >= 0) {
    const next = Math.min(max, items[i].qty + qty);
    if (next === items[i].qty) return false;
    items[i].qty = next;
  } else {
    items.push({
      id: p.id,
      slug: item.slug || p.id,
      title: p.title,
      price: p.price,
      size,
      qty,
      color: item.color || "",
      print: p.print || item.print || "",
    });
  }
  write(items);
  return true;
}

export function removeItem(id: string, size: string) {
  write(sanitizeCart().filter((x) => !(x.id === id && x.size === size)));
}

export function setQty(id: string, size: string, qty: number) {
  const p = catalogProduct(id);
  const max = p ? catalogMaxQty(p, size) : 0;
  const q = Math.max(0, Math.min(max, Math.floor(qty)));
  if (q < 1) {
    removeItem(id, size);
    return;
  }
  const items = sanitizeCart();
  const i = items.findIndex((x) => x.id === id && x.size === size);
  if (i < 0) return;
  items[i].qty = q;
  write(items);
}

export function changeSize(id: string, from: string, to: string) {
  if (from === to) return;
  const p = catalogProduct(id);
  if (!p || !p.sizes.includes(to) || !catalogSizeInStock(p, to)) return;
  const items = sanitizeCart();
  const i = items.findIndex((x) => x.id === id && x.size === from);
  if (i < 0) return;
  const max = catalogMaxQty(p, to);
  if (max < 1) return;
  const j = items.findIndex((x) => x.id === id && x.size === to);
  if (j >= 0) {
    if (items[j].qty + items[i].qty > max) return;
    items[j].qty += items[i].qty;
    items.splice(i, 1);
  } else {
    if (items[i].qty > max) return;
    items[i].size = to;
  }
  write(items);
}

export function clearCart() {
  write([]);
}

export function saveOrderSnapshot(shipping: number, checkoutId = "") {
  const items = sanitizeCart();
  const merce = items.reduce((n, i) => n + i.price * i.qty, 0);
  const snap: OrderSnapshot = { checkoutId, items, shipping, total: merce + shipping };
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(snap));
  } catch {
    /* must never block a PayPal capture that runs right after */
  }
}

export function consumeOrderSnapshot(checkoutId: string): OrderSnapshot | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw) as OrderSnapshot;
    if (snap.checkoutId !== checkoutId) return null;
    sessionStorage.removeItem(LAST_ORDER_KEY);
    if (checkoutId && JSON.stringify(read()) === JSON.stringify(snap.items)) clearCart();
    return snap;
  } catch {
    return null;
  }
}
