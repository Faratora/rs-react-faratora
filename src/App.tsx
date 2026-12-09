import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { CartSummary } from './components/CartSummary';
import { Header } from './components/Header';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';

function ShopLayout() {
  return (
    <div className="app-shell">
      <h1>Mini-shop — start here</h1>
      <Header />
      <main className="shop-layout">
        <div className="shop-content">
          <Outlet />
        </div>
        <CartSummary />
      </main>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<ShopLayout />}>
        <Route path="/" element={<ProductsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
