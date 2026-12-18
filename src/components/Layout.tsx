import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-logo">Rick &amp; Morty Catalog</span>
        <nav aria-label="Main navigation">
          <NavLink to="/characters?page=1">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
