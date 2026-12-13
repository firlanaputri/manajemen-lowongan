import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import { api } from './lib/api.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Alert from './components/Alert.jsx';
import MerchantListPage from './pages/merchant/MerchantListPage.jsx';
import MerchantDetailPage from './pages/merchant/MerchantDetailPage.jsx';
import LowonganFormPage from './pages/merchant/LowonganFormPage.jsx';
import AdminListPage from './pages/admin/AdminListPage.jsx';
import AdminDetailPage from './pages/admin/AdminDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Tanpa login: user aktif langsung diambil dari database lewat GET /portal/{merchant|admin}/me
function RoleLayout({ role }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setUser(await (role === 'SUPER_ADMIN' ? api.admin.me() : api.merchant.me()));
    } catch (err) {
      setError(err.message);
    }
  }, [role]);

  useEffect(() => {
    setUser(null);
    load();
  }, [load]);

  if (error) {
    return (
      <div className="screen-center">
        <Alert tone="error" title="Tidak bisa memuat user">
          {error}{' '}
          <button type="button" className="link-btn" onClick={load}>
            Coba lagi
          </button>
        </Alert>
      </div>
    );
  }
  if (!user) return <div className="screen-center">Memuat…</div>;
  return (
    <div className="app">
      <Header user={user} />
      <main className="container main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/merchant" replace />} />
      <Route path="/merchant" element={<RoleLayout role="MERCHANT" />}>
        <Route index element={<MerchantListPage />} />
        <Route path="tambah" element={<LowonganFormPage mode="add" />} />
        <Route path="lowongan/:id" element={<MerchantDetailPage />} />
        <Route path="lowongan/:id/edit" element={<LowonganFormPage mode="edit" />} />
      </Route>
      <Route path="/admin" element={<RoleLayout role="SUPER_ADMIN" />}>
        <Route index element={<AdminListPage />} />
        <Route path="approval/:id" element={<AdminDetailPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
