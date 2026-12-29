import type { Product } from '../types/product.ts';
import { addItem } from '../store/cartSlice.ts';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store/store.ts';

export default function ProductCard({ product }: { product: Product }) {
  const dispatch = useDispatch<AppDispatch>();
  return (
    <div>
      <img src={product.image} alt={product.title} />
      <div>{product.title}</div>
      <div>{`${product.price} $`}</div>
      <button onClick={() => dispatch(addItem(product))}>Add to cart</button>
    </div>
  );
}
