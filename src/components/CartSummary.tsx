import { useShopStore } from '../store/useShopStore';
import type { CartItem } from '../types/shop';

function CartItemRow({ item }: { item: CartItem }) {
  const updateQuantity = useShopStore((s) => s.updateQuantity);
  const removeFromCart = useShopStore((s) => s.removeFromCart);
  const { product, quantity } = item;

  return (
    <li className="cart-item">
      <div className="cart-item__title">
        <strong>{product.title}</strong>
        <span>${(product.price * quantity).toFixed(2)}</span>
      </div>
      <div className="cart-item__controls">
        <button
          type="button"
          aria-label={`Decrease ${product.title}`}
          onClick={() => updateQuantity(product.id, quantity - 1)}
        >
          -
        </button>
        <span>{quantity}</span>
        <button
          type="button"
          aria-label={`Increase ${product.title}`}
          onClick={() => updateQuantity(product.id, quantity + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="btn-danger"
          aria-label={`Remove ${product.title}`}
          onClick={() => removeFromCart(product.id)}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

export function CartSummary() {
  const items = useShopStore((s) => s.items);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <aside aria-label="Shopping cart" className="cart-panel">
      <h2>Cart ({totalCount})</h2>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <CartItemRow key={item.product.id} item={item} />
            ))}
          </ul>
          <p className="cart-total">
            <strong>Total: ${totalPrice.toFixed(2)}</strong>
          </p>
        </>
      )}
    </aside>
  );
}
