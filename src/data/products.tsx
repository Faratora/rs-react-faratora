import type { Product } from '../types/shop';

const SVG_NS = ['http://', 'www.w3.org', '/2000/svg'].join('');

const SVG_PLACEHOLDER = (label: string) =>
  `data:image/svg+xml;utf8,<svg xmlns="${SVG_NS}" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="%23e2e8f0"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="13">${label}</text></svg>`;

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Wireless Mechanical Keyboard',
    price: 89.99,
    category: 'electronics',
    image: SVG_PLACEHOLDER('Keyboard'),
  },
  {
    id: 2,
    title: 'Ergonomic Vertical Mouse',
    price: 49.5,
    category: 'electronics',
    image: SVG_PLACEHOLDER('Mouse'),
  },
  {
    id: 3,
    title: 'USB-C Multiport Hub',
    price: 34.0,
    category: 'accessories',
    image: SVG_PLACEHOLDER('USB-C Hub'),
  },
  {
    id: 4,
    title: 'Minimalist Desk Lamp',
    price: 42.0,
    category: 'home',
    image: SVG_PLACEHOLDER('Desk Lamp'),
  },
];
