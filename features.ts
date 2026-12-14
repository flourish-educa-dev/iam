export interface AccessOption {
  key: string
  label: string
}

export interface FeaturePermissionItem {
  key: string
  name: string
  homePath: string
  optionAccesses: AccessOption[]
}

export const features: FeaturePermissionItem[] = [
  // IAM
  {
    key: 'iam@pengguna',
    name: 'Manajemen Pengguna',
    homePath: '/iam/pengguna',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'iam@jenis-pengguna',
    name: 'Tipe Pengguna',
    homePath: '/iam/jenis-pengguna',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'iam@hak-akses',
    name: 'Peran & Hak Akses',
    homePath: '/iam/hak-akses',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },

  // Kurikulum
  {
    key: 'kurikulum@siswa',
    name: 'Siswa & Biodata',
    homePath: '/kurikulum/siswa',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@guru-pegawai',
    name: 'Guru & Pegawai',
    homePath: '/kurikulum/guru-pegawai',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@kelas',
    name: 'Rombongan Belajar (Kelas)',
    homePath: '/kurikulum/kelas',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@mata-pelajaran',
    name: 'Mata Pelajaran & Kurikulum',
    homePath: '/kurikulum/pembelajaran',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@ekstrakurikuler',
    name: 'Ekstrakurikuler',
    homePath: '/kurikulum/ekstrakurikuler',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@kalender-akademik',
    name: 'Kalender Akademik',
    homePath: '/kalender-akademik',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@penilaian',
    name: 'Penilaian & Rapor',
    homePath: '/kurikulum/penilaian',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@predikat-nilai',
    name: 'Predikat Nilai',
    homePath: '/kurikulum/konfigurasi/predikat-nilai',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'update', label: 'Mengubah' },
    ],
  },
  {
    key: 'kurikulum@role-akses',
    name: 'Role & Hak Akses',
    homePath: '/kurikulum/konfigurasi/role-akses',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@berita',
    name: 'Berita & Informasi',
    homePath: '/news',
    optionAccesses: [
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'kurikulum@banner',
    name: 'Pengaturan Banner',
    homePath: '/setting-banner',
    optionAccesses: [
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },

  // Presensi
  {
    key: 'presensi@siswa',
    name: 'Presensi Mandiri & Riwayat Siswa',
    homePath: '/presensi',
    optionAccesses: [
      { key: 'read', label: 'Melihat Riwayat' },
      { key: 'create', label: 'Presensi Mandiri / Pengajuan' },
    ],
  },
  {
    key: 'presensi@aktivitas',
    name: 'Manajemen Aktivitas Presensi',
    homePath: '/presensi',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'presensi@master',
    name: 'Master Admin Presensi',
    homePath: '/presensi/admin',
    optionAccesses: [
      { key: 'read', label: 'Melihat Master Admin' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah & Bulk Edit' },
      { key: 'delete', label: 'Menghapus & Bulk Delete' },
    ],
  },
  {
    key: 'presensi@harian',
    name: 'Presensi Harian Guru & Petugas',
    homePath: '/presensi',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
    ],
  },
  {
    key: 'presensi@perizinan',
    name: 'Izin, Sakit & Dispensasi',
    homePath: '/presensi/admin/detail',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Mengajukan' },
      { key: 'approve', label: 'Verifikasi / Menyetujui' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'presensi@rekap',
    name: 'Rekapitulasi & Laporan',
    homePath: '/presensi/detail/rekap',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'export', label: 'Ekspor Laporan' },
    ],
  },

  // Jurnal
  {
    key: 'jurnal@catatan',
    name: 'Catatan Jurnal',
    homePath: '/jurnal',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'jurnal@rekap',
    name: 'Rekapitulasi Jurnal',
    homePath: '/jurnal/rekap',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'export', label: 'Ekspor Excel' },
    ],
  },
  {
    key: 'jurnal@kategori',
    name: 'Kategori Kegiatan',
    homePath: '/jurnal/kategori',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'jurnal@peserta',
    name: 'Peserta Kegiatan',
    homePath: '/jurnal/peserta',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
    ],
  },

  // Tatib
  {
    key: 'tatib@rule-school',
    name: 'Peraturan Sekolah',
    homePath: '/tatib/peraturan',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@rule-school-category',
    name: 'Kategori Peraturan',
    homePath: '/tatib/kategori-peraturan',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@scoring-tier',
    name: 'Batasan Skor & Range Sanksi',
    homePath: '/tatib/batasan-skor',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@student-violation',
    name: 'Pelanggaran Siswa',
    homePath: '/tatib/pelanggaran',
    optionAccesses: [
      { key: 'read', label: 'Melihat Semua' },
      { key: 'create', label: 'Mencatat Pelanggaran' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@my-violation',
    name: 'Pelanggaran Saya (Siswa)',
    homePath: '/tatib/pelanggaran-saya',
    optionAccesses: [
      { key: 'read', label: 'Melihat Riwayat Pribadi' },
    ],
  },
  {
    key: 'tatib@student-achievement',
    name: 'Penghargaan Siswa',
    homePath: '/tatib/penghargaan',
    optionAccesses: [
      { key: 'read', label: 'Melihat Semua' },
      { key: 'create', label: 'Mencatat Penghargaan' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@my-achievement',
    name: 'Penghargaan Saya (Siswa)',
    homePath: '/tatib/penghargaan-saya',
    optionAccesses: [
      { key: 'read', label: 'Melihat Riwayat Pribadi' },
    ],
  },
  {
    key: 'tatib@achievement',
    name: 'Jenis Penghargaan',
    homePath: '/tatib/jenis-penghargaan',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@achievement-category',
    name: 'Kategori Penghargaan',
    homePath: '/tatib/kategori-penghargaan',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tatib@portofolio-non-academic',
    name: 'Portofolio Non-Akademik Siswa',
    homePath: '/tatib/portofolio-non-akademik',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'export', label: 'Cetak / Unduh PDF' },
    ],
  },
  {
    key: 'tatib@my-portofolio',
    name: 'Portofolio Saya (Siswa)',
    homePath: '/tatib/portofolio-non-akademik',
    optionAccesses: [
      { key: 'read', label: 'Melihat & Unduh PDF Pribadi' },
    ],
  },

  // Tabungan
  {
    key: 'tabungan@program',
    name: 'Program Tabungan',
    homePath: '/tabungan/program',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'create', label: 'Membuat' },
      { key: 'update', label: 'Mengubah' },
      { key: 'close', label: 'Menutup / Membuka Program' },
      { key: 'disburse', label: 'Pencairan Kas / Belanja Program' },
      { key: 'delete', label: 'Menghapus' },
    ],
  },
  {
    key: 'tabungan@transaksi',
    name: 'Pencatatan Transaksi & Kasir',
    homePath: '/tabungan/transaksi',
    optionAccesses: [
      { key: 'read', label: 'Melihat Riwayat' },
      { key: 'create', label: 'Catat Transaksi / Kasir (Khusus Admin & Bendahara)' },
      { key: 'bulk', label: 'Catat Kolektif Massal (Khusus Admin & Bendahara)' },
      { key: 'print', label: 'Cetak Struk Transaksi' },
      { key: 'delete', label: 'Membatalkan / Void' },
    ],
  },
  {
    key: 'tabungan@rekap',
    name: 'Rekapitulasi Program & Kelas',
    homePath: '/tabungan/program/detail/rekap',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'export', label: 'Ekspor Excel & PDF' },
    ],
  },
  {
    key: 'tabungan@mutasi-siswa',
    name: 'Buku Mutasi Siswa',
    homePath: '/tabungan/program/detail/rekap/siswa',
    optionAccesses: [
      { key: 'read', label: 'Melihat' },
      { key: 'print', label: 'Cetak Buku Mutasi' },
    ],
  },
  {
    key: 'tabungan@rekening-siswa',
    name: 'Rekening & Saldo Siswa',
    homePath: '/tabungan',
    optionAccesses: [
      { key: 'read', label: 'Melihat Saldo' },
      { key: 'topup', label: 'Top Up (QRIS / VA)' },
      { key: 'withdraw', label: 'Tarik Saldo Siswa' },
      { key: 'allocate', label: 'Alokasi ke Program' },
    ],
  },

  // E-Learning
  {
    key: 'learning@tugas',
    name: 'Tugas Belajar',
    homePath: '/tugas',
    optionAccesses: [
      { key: 'read', label: 'Akses Tugas' },
    ],
  },

  // E-Dokumen
  {
    key: 'document@berkas',
    name: 'Repositori Berkas',
    homePath: '/document',
    optionAccesses: [
      { key: 'read', label: 'Melihat & Mengunduh' },
      { key: 'create', label: 'Mengunggah Berkas' },
      { key: 'update', label: 'Mengubah Metadata' },
      { key: 'delete', label: 'Menghapus Berkas' },
    ],
  },
  {
    key: 'document@folder',
    name: 'Direktori & Folder',
    homePath: '/document',
    optionAccesses: [
      { key: 'read', label: 'Melihat Folder' },
      { key: 'create', label: 'Membuat Folder' },
      { key: 'update', label: 'Mengubah Folder' },
      { key: 'delete', label: 'Menghapus Folder' },
    ],
  },
  {
    key: 'document@hak-akses',
    name: 'Hak Akses Berkas',
    homePath: '/document',
    optionAccesses: [
      { key: 'read', label: 'Melihat Akses' },
      { key: 'manage', label: 'Mengelola Hak Akses Pengguna' },
    ],
  },
];

export default features;
