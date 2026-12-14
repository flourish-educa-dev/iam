import { Knex } from "knex";
import { db } from "@/externals/utils/db";

const defaultSchoolProfile = {
  name: 'SD Negeri 1 Nusantara',
  tagline: 'Tiada Hari Tanpa Prestasi',
  government_name: 'PEMERINTAH KOTA BANDUNG',
  agency_name: 'DINAS PENDIDIKAN',
  address: 'Jl. Merdeka No. 1, Babakan Ciamis, Kec. Sumur Bandung',
  city: 'Kota Bandung',
  province: 'Jawa Barat',
  postal_code: '40117',
  phone: '(022) 4203648',
  email: 'info@sdn1nusantara.sch.id',
  website: 'https://sdn1nusantara.sch.id',
  logo: '/public/main-logo.png',
  primary_color: '#2c595a',
  secondary_color: '#fd6300'
};

export async function seed(knex: Knex): Promise<void> {
  // Seed single school profile if entities table is empty or missing logo
  const existingEntity = await db.auth.table("entities").first();
  if (!existingEntity) {
    await db.auth.table("entities").create(defaultSchoolProfile);
  } else if (!existingEntity.logo) {
    await db.auth.table("entities")
      .where('id', existingEntity.id)
      .update({ logo: defaultSchoolProfile.logo });
  }

  // Skip if roles already exist
  const existingRoles = await db.auth.table("roles").count('* as count').first();
  if (existingRoles && Number(existingRoles.count) > 0) {
    console.warn('Roles already exist, skipping...');
    return;
  }

  await db.auth.table("roles").create({
    name: 'Admin',
    code: 'iam|admin',
    is_system: true,
    permissions: {
      '_app': 'iam',
      'iam@pengguna': ['read', 'create', 'update', 'delete'],
      'iam@jenis-pengguna': ['read', 'create', 'update', 'delete'],
      'iam@hak-akses': ['read', 'create', 'update', 'delete'],
    },
  });

  await db.auth.table("roles").create({
    name: 'Admin',
    code: 'kurikulum|admin',
    is_system: true,
    permissions: {
      'kurikulum@dashboard': ['read'],
      'kurikulum@siswa': ['read', 'create', 'update', 'delete'],
      'kurikulum@guru-pegawai': ['read', 'create', 'update', 'delete'],
      'kurikulum@kelas': ['read', 'create', 'update', 'delete'],
      'kurikulum@mata-pelajaran': ['read', 'create', 'update', 'delete'],
      'kurikulum@ekstrakurikuler': ['read', 'create', 'update', 'delete'],
      'kurikulum@kalender-akademik': ['read', 'create', 'update', 'delete'],
      'kurikulum@penilaian': ['read', 'create', 'update', 'delete'],
      'kurikulum@predikat-nilai': ['read', 'update'],
      'kurikulum@role-akses': ['read', 'create', 'update', 'delete'],
      'kurikulum@berita': ['create', 'update', 'delete'],
      'kurikulum@banner': ['create', 'update', 'delete'],
    },
  });

  await db.auth.table("roles").create({
    name: 'Guru',
    code: 'kurikulum|guru',
    is_system: true,
    permissions: {
      'kurikulum@siswa': ['read'],
      'kurikulum@kelas': ['read'],
      'kurikulum@mata-pelajaran': ['read'],
      'kurikulum@ekstrakurikuler': ['read', 'update'],
      'kurikulum@kalender-akademik': ['read'],
      'kurikulum@penilaian': ['read', 'create', 'update'],
      'kurikulum@predikat-nilai': ['read'],
    },
  });

  await db.auth.table("roles").create({
    name: 'Siswa',
    code: 'kurikulum|siswa',
    is_system: true,
    permissions: {
      'kurikulum@kalender-akademik': ['read'],
      'kurikulum@penilaian': ['read'],
    },
  });

  // E-Learning Plugin Module Roles
  await db.auth.table("roles").create({
    name: 'Admin',
    code: 'learning|admin',
    is_system: true,
    permissions: {
      'learning@tugas': ['read'],
      '_app': 'learning',
    },
  });

  await db.auth.table("roles").create({
    name: 'Guru',
    code: 'learning|guru',
    is_system: true,
    permissions: {
      'learning@tugas': ['read'],
      '_app': 'learning',
    },
  });

  await db.auth.table("roles").create({
    name: 'Siswa',
    code: 'learning|siswa',
    is_system: true,
    permissions: {
      'learning@tugas': ['read'],
      '_app': 'learning',
    },
  });

  // E-Dokumen Module Roles
  await db.auth.table("roles").create({
    name: 'Admin',
    code: 'document|admin',
    is_system: true,
    permissions: {
      '_app': 'document',
      'document@berkas': ['read', 'create', 'update', 'delete'],
      'document@folder': ['read', 'create', 'update', 'delete'],
      'document@hak-akses': ['read', 'manage'],
    },
  });

  await db.auth.table("roles").create({
    name: 'Guru',
    code: 'document|guru',
    is_system: true,
    permissions: {
      '_app': 'document',
      'document@berkas': ['read', 'create', 'update'],
      'document@folder': ['read', 'create'],
      'document@hak-akses': ['read'],
    },
  });

  await db.auth.table("roles").create({
    name: 'Siswa',
    code: 'document|siswa',
    is_system: true,
    permissions: {
      '_app': 'document',
      'document@berkas': ['read'],
      'document@folder': ['read'],
    },
  });
}
