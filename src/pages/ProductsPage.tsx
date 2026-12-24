import { useEffect } from 'react';
import { useShopStore } from '../store/useShopStore';
import type { Product } from '../types/shop';

function ProductCard({ product }: { product: Product }) {
  const addToCart = useShopStore((s) => s.addToCart);

  return (
    <li className="product-card">
      <img src={product.image} alt={product.title} width={120} height={120} />
      <span className="product-category">{product.category}</span>
      <h3>{product.title}</h3>
      <p className="product-price">${product.price.toFixed(2)}</p>
      <button type="button" onClick={() => addToCart(product)}>
        Add to cart
      </button>
    </li>
  );
}

export function ProductsPage() {
  const products = useShopStore((s) => s.products);
  const status = useShopStore((s) => s.status);
  const loadProducts = useShopStore((s) => s.loadProducts);

  useEffect(() => {
    if (status === 'idle') {
      void loadProducts();
    }
  }, [status, loadProducts]);

  return (
    <section aria-label="Products catalog">
      <h1>Products</h1>
      {status === 'loading' && <output>Loading products...</output>}
      {status === 'failed' && (
        <div className="load-error">
          <p role="alert">Could not reach the products API. Showing the local catalog instead.</p>
          <button type="button" onClick={() => void loadProducts()}>
            Retry
          </button>
        </div>
      )}
      <ul className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
