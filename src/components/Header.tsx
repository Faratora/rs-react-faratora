import { NavLink } from 'react-router';
import { useTheme } from '../hooks/useTheme';

export function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="shop-header">
      <div className="container">
        <div className="shop-header__inner">
          <span className="shop-logo">Mini-Shop</span>
          <nav aria-label="Main navigation">
            <NavLink to="/">Products</NavLink>
            <NavLink to="/about">About</NavLink>
          </nav>
          <button type="button" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
        </div>
      </div>
    </header>
  );
}
