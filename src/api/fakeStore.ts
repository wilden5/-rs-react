import type { Product } from '../types/product.ts';

export async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  let response: Response;
  try {
    response = await fetch('https://fakestoreapi.com/products', { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new Error('Network error while loading products', { cause: error });
  }
  if (!response.ok) throw new Error(`Failed to load products (status ${response.status})`);
  return (await response.json()) as Product[];
}
