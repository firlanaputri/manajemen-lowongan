import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import { api } from './lib/api.js';
import { SCOPES, ScopeContext } from './lib/scope.jsx';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import Footer from './components/Footer.jsx';
import Alert from './components/Alert.jsx';
import LowonganListPage from './pages/lowongan/LowonganListPage.jsx';
import LowonganDetailPage from './pages/lowongan/LowonganDetailPage.jsx';
import LowonganFormPage from './pages/lowongan/LowonganFormPage.jsx';
import AdminListPage from './pages/admin/AdminListPage.jsx';
import AdminDetailPage from './pages/admin/AdminDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Tanpa login: user aktif langsung diambil dari database lewat GET /portal/{merchant|admin}/me
function RoleLayout({ role }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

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
    <ScopeContext.Provider value={SCOPES[role]}>
      <div className="app">
        <Header user={user} menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
        <div className="layout">
          <Sidebar role={role} open={menuOpen} onClose={closeMenu} />
          <div className="layout__content">
            <main className="container main">
              <Outlet />
            </main>
            <Footer />
          </div>
        </div>
      </div>
    </ScopeContext.Provider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/merchant" replace />} />
      <Route path="/merchant" element={<RoleLayout role="MERCHANT" />}>
        <Route index element={<LowonganListPage />} />
        <Route path="tambah" element={<LowonganFormPage key="add" mode="add" />} />
        <Route path="lowongan/:id" element={<LowonganDetailPage />} />
        <Route path="lowongan/:id/edit" element={<LowonganFormPage key="edit" mode="edit" />} />
      </Route>
      <Route path="/admin" element={<RoleLayout role="SUPER_ADMIN" />}>
        {/* Approval Lowongan */}
        <Route index element={<AdminListPage />} />
        <Route path="approval/:id" element={<AdminDetailPage />} />
        {/* Manajemen Lowongan: halaman yang sama dengan Merchant, ditambah field Nama Perusahaan */}
        <Route path="lowongan" element={<LowonganListPage />} />
        <Route path="lowongan/tambah" element={<LowonganFormPage key="add" mode="add" />} />
        <Route path="lowongan/:id" element={<LowonganDetailPage />} />
        <Route path="lowongan/:id/edit" element={<LowonganFormPage key="edit" mode="edit" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
