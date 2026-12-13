// "Scope" halaman lowongan: Merchant dan Super Admin memakai halaman daftar, detail,
// tambah, dan edit lowongan yang sama. Bedanya hanya API, alamat halaman, dan label.
import { createContext, useContext } from 'react';
import { api } from './api.js';

export const SCOPES = {
  MERCHANT: {
    isAdmin: false,
    api: api.merchant,
    menuLabel: 'Lowongan Saya',
    listTitle: 'Daftar Lowongan',
    listSubtitle: 'Kelola lowongan yang Anda ajukan. Lowongan baru tayang di job portal setelah disetujui Super Admin.',
    paths: {
      list: '/merchant',
      add: '/merchant/tambah',
      detail: (id) => `/merchant/lowongan/${id}`,
      edit: (id) => `/merchant/lowongan/${id}/edit`,
    },
  },
  SUPER_ADMIN: {
    isAdmin: true,
    api: api.adminLowongan,
    menuLabel: 'Manajemen Lowongan',
    listTitle: 'Manajemen Lowongan',
    listSubtitle:
      'Kelola lowongan semua Merchant. Lowongan yang ditambah atau diubah tetap masuk Approval Lowongan sebelum tayang.',
    paths: {
      list: '/admin/lowongan',
      add: '/admin/lowongan/tambah',
      detail: (id) => `/admin/lowongan/${id}`,
      edit: (id) => `/admin/lowongan/${id}/edit`,
    },
  },
};

export const ScopeContext = createContext(SCOPES.MERCHANT);
export const useScope = () => useContext(ScopeContext);
