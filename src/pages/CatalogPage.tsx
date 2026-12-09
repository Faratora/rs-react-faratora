import { Outlet } from 'react-router';

export function CatalogPage() {
  return (
    <section>
      <h1>Characters</h1>
      <Outlet />
    </section>
  );
}
