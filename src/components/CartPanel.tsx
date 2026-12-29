import { useDispatch, useSelector } from 'react-redux';
import { removeItem, selectCartItems, selectCartTotal, setQuantity } from '../store/cartSlice.ts';
import type { AppDispatch } from '../store/store.ts';

export default function CartPanel() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch<AppDispatch>();

  if (items.length === 0) {
    return <aside>Cart is empty</aside>;
  }

  return (
    <aside>
      <h2>Cart</h2>
      <ul>
        {items.map((item) => (
          <li key={item.product.id}>
            <img src={item.product.image} alt={item.product.title} width={40} height={40} />
            <span>{item.product.title}</span> — <span>${item.product.price}</span>
            <div>
              <button
                type="button"
                onClick={() =>
                  dispatch(setQuantity({ id: item.product.id, quantity: item.quantity - 1 }))
                }
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                type="button"
                onClick={() =>
                  dispatch(setQuantity({ id: item.product.id, quantity: item.quantity + 1 }))
                }
              >
                +
              </button>
              <button type="button" onClick={() => dispatch(removeItem(item.product.id))}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p>Total: ${total.toFixed(2)}</p>
    </aside>
  );
}
