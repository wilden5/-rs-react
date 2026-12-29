import { useSelector } from 'react-redux';
import { selectProducts, selectProductsStatus } from '../store/productsSlice.ts';
import type { Product } from '../types/product.ts';
import ProductCard from './ProductCard.tsx';

export default function ProductList() {
  const products = useSelector(selectProducts);
  const status = useSelector(selectProductsStatus);

  if (status === 'loading') return <p>Loading...</p>;
  if (status === 'error') return <p role="alert">Failed to load products</p>;

  return (
    <ul>
      {products.map((product: Product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
