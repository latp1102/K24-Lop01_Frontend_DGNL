import { Navigate, Route, Routes } from 'react-router-dom';
import ToastProvider from './context/ToastContext.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <header className="app-header">BookNest Admin</header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
          <Route path="*" element={<p className="state">Không tìm thấy trang.</p>} />
        </Routes>
      </main>
    </ToastProvider>
  );
}
