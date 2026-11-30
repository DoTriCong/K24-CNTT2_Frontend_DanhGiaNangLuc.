import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import Products from './pages/Products.jsx';

export default function App() {
  return (
    <ToastProvider>
      <div className="app">
        <header className="header">
          <div className="header-content">
            <Link to="/products" className="header-title">Techzone admin</Link>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<Products />} />
            <Route path="*" element={<Navigate to="/products" replace />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
