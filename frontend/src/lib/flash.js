// Pesan sukses/gagal yang dibawa saat pindah halaman: navigate(path, { state: { flash } })
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

export function useFlash() {
  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(location.state?.flash ?? null);

  useEffect(() => {
    if (location.state?.flash) {
      setFlash(location.state.flash);
      // Hapus dari history supaya tidak muncul lagi saat refresh
      navigate(location.pathname + location.search, { replace: true, state: null });
      window.scrollTo({ top: 0 });
    }
  }, [location, navigate]);

  return [flash, setFlash];
}
