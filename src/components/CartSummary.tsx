import { useSelector } from 'react-redux';
import { selectCartCount, selectCartTotal } from '../store/cartSlice.ts';

export default function CartSummary() {
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);
  return (
    <div>
      Cart: {count} item(s) - ${total.toFixed(2)}
    </div>
  );
}
