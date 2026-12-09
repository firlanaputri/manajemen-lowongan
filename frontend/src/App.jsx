import { Navigate, Outlet, Route, Routes } from 'react-router';
import { homePathFor, useSession } from './lib/session.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MerchantListPage from './pages/merchant/MerchantListPage.jsx';
import MerchantDetailPage from './pages/merchant/MerchantDetailPage.jsx';
import LowonganFormPage from './pages/merchant/LowonganFormPage.jsx';
import AdminListPage from './pages/admin/AdminListPage.jsx';
import AdminDetailPage from './pages/admin/AdminDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Halaman yang butuh user dengan peran tertentu
function RoleLayout({ role }) {
  const { user, loading } = useSession();
  if (loading) return <div className="screen-center">Memuat…</div>;
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to={homePathFor(user)} replace />;
  return (
    <div className="app">
      <Header />
      {/* key: halaman dimuat ulang saat user diganti */}
      <main className="container main" key={user.id}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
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
