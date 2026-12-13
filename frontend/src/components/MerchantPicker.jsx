// Dropdown "Masuk sebagai" di header Portal Merchant. Belum ada login, jadi Merchant aktif
// dipilih di sini, disimpan di localStorage, dan dikirim ke backend lewat header x-merchant-id.
import { useEffect, useState } from 'react';
import { api, setMerchantAktif } from '../lib/api.js';
import { ChevronDownIcon } from './Icons.jsx';

export default function MerchantPicker({ user }) {
  const [merchants, setMerchants] = useState([]);

  useEffect(() => {
    api.merchants().then(setMerchants).catch(() => setMerchants([]));
  }, []);

  // Hanya satu Merchant: tidak ada yang perlu dipilih
  if (merchants.length < 2) return null;

  const pilih = (e) => {
    setMerchantAktif(e.target.value);
    // Muat ulang agar semua data (daftar, notifikasi) memakai Merchant baru
    window.location.assign('/merchant');
  };

  return (
    <label className="merchant-picker">
      <span className="merchant-picker__label">Masuk sebagai</span>
      <span className="merchant-picker__field">
        <select value={user.id} onChange={pilih} aria-label="Masuk sebagai Merchant">
          {merchants.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nama_perusahaan}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={16} />
      </span>
    </label>
  );
}
