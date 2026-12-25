import { Cart, CartItem } from '../models/cart';

const STORAGE_KEY = 'mini-ecommerce-cart';

export function readCart(): Cart {
  try {
    return parseCart(typeof window === 'undefined' ? null : window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return { items: [] };
  }
}

export function writeCart(cart: Cart): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Keep the in-memory cart available if browser storage is unavailable.
  }
}

export function watchCart(onChange: (cart: Cart) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onChange(parseCart(event.newValue));
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

function parseCart(value: string | null): Cart {
  try {
    const parsed: unknown = JSON.parse(value ?? '{}');
    if (!isRecord(parsed) || !Array.isArray(parsed['items'])) return { items: [] };
    return { items: parsed['items'].filter(isCartItem) };
  } catch {
    return { items: [] };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value) || !isRecord(value['product'])) return false;
  const product = value['product'];
  const quantity = value['quantity'];
  return typeof product['id'] === 'number' && Number.isInteger(product['id']) &&
    typeof product['name'] === 'string' && typeof product['description'] === 'string' &&
    typeof product['price'] === 'number' && Number.isFinite(product['price']) &&
    typeof product['imageUrl'] === 'string' && typeof product['isActive'] === 'boolean' &&
    typeof product['stockQuantity'] === 'number' && Number.isInteger(product['stockQuantity']) && product['stockQuantity'] >= 0 &&
    typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0;
}
