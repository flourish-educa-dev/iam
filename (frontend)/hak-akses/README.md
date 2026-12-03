# Dokumentasi Menu: Hak Akses (Master Peran & Hak Akses)

## 1. Overview & Tujuan
Menu **Hak Akses** (`/iam/hak-akses`) mengelola daftar master peran (role) per sub-aplikasi pada ekosistem Flourish beserta konfigurasi izin fitur (`permissions`) dan penugasan anggota pengguna pada masing-masing peran. Konten halaman mengadopsi modul `role-akses` dari sub-aplikasi Kurikulum dengan tetap mempertahankan layout khas sub-aplikasi IAM (`template.tsx` + `HeaderApp` + `.app-container` + `.card`).

- **Target Pengguna**: Super Admin & Administrator IAM / Modul
- **Hak Akses (`ca()`)**: `iam@hak-akses` (`read`, `create`, `update`, `delete`) atau `kurikulum@role-akses` (`read`, `create`, `update`, `delete`)

---

## 2. Fitur & User Flow
1. **Daftar Master Peran (`/iam/hak-akses`)**:
   - Menampilkan peran dikelompokkan per sub-aplikasi dari `app/iam/apps.tsx`.
   - Setiap baris peran menampilkan nama peran, badge **Sistem** (jika `is_system: true`), kode peran (`code`), tombol jumlah anggota (`X Pengguna`), tombol edit (`NotePencilIcon`), serta menu dropdown (`Buat Salinan`, `Hapus Peran`).
   - Tombol `+ Tambah Role di [Nama App]` pada footer tabel menuju formulir penambahan peran.
2. **Formulir Peran & Hak Akses (`/iam/hak-akses/form`)**:
   - Mendukung mode tambah (`POST /iam/api/role`) dan edit (`PUT /iam/api/role/:id`).
   - Input nama peran dengan pratinjau auto-generated code (`${appCode}|${slug}`).
   - Tabel izin fitur (`RoleFeaturePermissionTable`) terhubung dengan `app/iam/features.ts`, dilengkapi tombol preview iframe per fitur dan toggle izin akses per aksi.
3. **Daftar Pengguna Peran (`/iam/hak-akses/pengguna`)**:
   - Menampilkan anggota pengguna pada peran terkait melalui `<Table>` (`GET /iam/api/user?role_ids=...`).
   - Mendukung aksi tunggal & massal **Unset Role** (`DELETE /iam/api/role/user`) serta modal **Tambah Pengguna** (`POST /iam/api/role/user`) dengan pencarian dan filter tipe pengguna (`Semua`, `Guru & Pegawai`, `Siswa`).

---

## 3. Struktur Komponen & Berkas
- `app/iam/apps.tsx`: Daftar sub-aplikasi dan ikon modul.
- `app/iam/features.ts`: Daftar fitur dan opsi izin akses lintas modul.
- `app/iam/(frontend)/hak-akses/page.tsx`: Halaman daftar peran per sub-aplikasi dalam layout IAM.
- `app/iam/(frontend)/hak-akses/_partials/RoleAppTable.tsx`: Tabel peran modular per sub-aplikasi.
- `app/iam/(frontend)/hak-akses/form/page.tsx`: Halaman formulir peran dan matriks hak akses.
- `app/iam/(frontend)/hak-akses/form/_partials/RoleFeaturePermissionTable.tsx`: Tabel izin akses fitur dengan preview iframe.
- `app/iam/(frontend)/hak-akses/pengguna/page.tsx`: Halaman daftar pengguna peran.
- `app/iam/(frontend)/hak-akses/pengguna/_partials/RoleUserList.tsx`: Komponen tabel anggota peran.
- `app/iam/(frontend)/hak-akses/pengguna/_partials/AddRoleUserModal.tsx`: Modal penambahan pengguna ke peran.

---

## 4. Integrasi Backend & Database
- **Controller**: `app/iam/_backend/controllers/RoleController.ts` & `UserController.ts`
- **Tabel Database**: `roles` (`name`, `code`, `is_system`, `permissions` JSONB), `user_roles` (`user_id`, `role_id`), `users`.
- **Endpoints**:
  - `GET /iam/api/role`: Daftar peran beserta `member_count` (mendukung `?filters=["id","=",id]` dan `?per_page=all`).
  - `POST /iam/api/role`: Tambah peran baru (validasi unik `code`).
  - `PUT /iam/api/role/:id`: Perbarui peran & `permissions` (validasi unik `code`).
  - `DELETE /iam/api/role`: Soft delete peran non-sistem (`is_system = false`).
  - `GET /iam/api/user`: Daftar anggota (`role_ids`) dan kandidat (`not_in_role_ids`).
  - `POST /iam/api/role/user`: Tugaskan pengguna ke peran.
  - `DELETE /iam/api/role/user`: Cabut penugasan pengguna dari peran.

---

## 5. State Management & Business Rules
- Peran bawaan dengan `is_system: true` tidak dapat dihapus baik di UI maupun di backend (`where('is_system', false)`).
- Kode peran harus unik di antara peran aktif (`deleted_at IS NULL`).
- Pengelolaan JSONB (`permissions`) dilakukan native oleh Knex/PostgreSQL tanpa `JSON.parse()` atau `JSON.stringify()` manual di controller.

---

## 6. Roadmap & Catatan
- Pastikan migrasi dan seeder IAM telah dijalankan jika menggunakan database terpisah agar skema `roles`, `user_roles`, `users`, `user_types`, `entities`, dan `tokens` selaras dengan sub-aplikasi Kurikulum.
