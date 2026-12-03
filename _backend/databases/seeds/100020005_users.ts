import { Knex } from "knex";
import bcrypt from 'bcryptjs'
import { db } from "@/externals/utils/db";

const STUDENT_PROFILES = [
  {
    name: 'Muhammad Fauzan Ramadhan',
    gender: 'laki-laki',
    birth_place: 'Bandung',
    birth_date: '2008-08-14',
    religion: 'Islam',
    address: 'Jl. Gegerkalong Hilir No. 45, RT 02/RW 05, Sukasari, Kota Bandung',
    phone: '0812-3456-7890',
    father_name: 'Bambang Sutrisno',
    father_job: 'Wiraswasta / Pengusaha',
    mother_name: 'Endang Purwaningsih',
    mother_job: 'Ibu Rumah Tangga',
    parent_phone: '0813-9876-5432',
    previous_school: 'SD Negeri 1 Coblong Bandung',
    admission_track: 'Zonasi Domisili (Reguler)',
  },
  {
    name: 'Siti Nurhaliza Putri',
    gender: 'perempuan',
    birth_place: 'Bandung',
    birth_date: '2008-11-20',
    religion: 'Islam',
    address: 'Jl. Setiabudhi No. 128, RT 04/RW 02, Cidadap, Kota Bandung',
    phone: '0813-1122-3344',
    father_name: 'Ahmad Sudrajat',
    father_job: 'Pegawai Negeri Sipil (PNS)',
    mother_name: 'Dewi Sartika',
    mother_job: 'Guru / Pendidik',
    parent_phone: '0812-4455-6677',
    previous_school: 'SD Negeri Isola Bandung',
    admission_track: 'Prestasi Akademik',
  },
  {
    name: 'Ahmad Rizky Pratama',
    gender: 'laki-laki',
    birth_place: 'Cimahi',
    birth_date: '2008-03-15',
    religion: 'Islam',
    address: 'Jl. Amir Machmud No. 88, RT 01/RW 07, Cimahi Tengah, Kota Cimahi',
    phone: '0857-2233-4455',
    father_name: 'Hendra Gunawan',
    father_job: 'Karyawan Swasta',
    mother_name: 'Rina Marlina',
    mother_job: 'Wiraswasta',
    parent_phone: '0856-7788-9900',
    previous_school: 'SD Negeri Baros Mandiri 1',
    admission_track: 'Zonasi Domisili (Reguler)',
  },
  {
    name: 'Dewi Lestari Handayani',
    gender: 'perempuan',
    birth_place: 'Bandung',
    birth_date: '2008-07-09',
    religion: 'Islam',
    address: 'Jl. Cihampelas No. 201, RT 03/RW 08, Coblong, Kota Bandung',
    phone: '0878-3344-5566',
    father_name: 'Agus Setiawan',
    father_job: 'TNI / Polri',
    mother_name: 'Yuli Astuti',
    mother_job: 'Ibu Rumah Tangga',
    parent_phone: '0877-1122-3344',
    previous_school: 'SD Kartika X-1 Bandung',
    admission_track: 'Afirmasi KETM',
  },
  {
    name: 'Budi Santoso Wibowo',
    gender: 'laki-laki',
    birth_place: 'Sumedang',
    birth_date: '2008-05-25',
    religion: 'Islam',
    address: 'Jl. Dago Giri No. 15, RT 02/RW 04, Coblong, Kota Bandung',
    phone: '0819-5566-7788',
    father_name: 'Joko Wibowo',
    father_job: 'Wiraswasta',
    mother_name: 'Sri Rahayu',
    mother_job: 'Perawat',
    parent_phone: '0818-9900-1122',
    previous_school: 'SD Negeri Dago 1 Bandung',
    admission_track: 'Zonasi Domisili (Reguler)',
  },
  {
    name: 'Anisa Rahmawati',
    gender: 'perempuan',
    birth_place: 'Bandung',
    birth_date: '2008-09-12',
    religion: 'Islam',
    address: 'Jl. Sarijadi Raya No. 60, RT 05/RW 03, Sukasari, Kota Bandung',
    phone: '0852-1234-8765',
    father_name: 'Dedi Kusnadi',
    father_job: 'Dosen / Akademisi',
    mother_name: 'Nur Aini',
    mother_job: 'Apoteker',
    parent_phone: '0853-9876-1234',
    previous_school: 'SD Negeri Sarijadi 3 Bandung',
    admission_track: 'Prestasi Akademik',
  },
  {
    name: 'Dimas Saputra Nugraha',
    gender: 'laki-laki',
    birth_place: 'Garut',
    birth_date: '2008-01-30',
    religion: 'Islam',
    address: 'Jl. Surya Sumantri No. 42, RT 01/RW 06, Sukajadi, Kota Bandung',
    phone: '0821-3456-9012',
    father_name: 'Asep Nugraha',
    father_job: 'Pedagang / Wiraswasta',
    mother_name: 'Lilis Suryani',
    mother_job: 'Ibu Rumah Tangga',
    parent_phone: '0822-7890-3456',
    previous_school: 'SD Negeri Sukagalih 1',
    admission_track: 'Zonasi Domisili (Reguler)',
  },
  {
    name: 'Tiara Indah Permatasari',
    gender: 'perempuan',
    birth_place: 'Bandung',
    birth_date: '2008-10-04',
    religion: 'Islam',
    address: 'Jl. Sukajadi No. 175, RT 03/RW 09, Sukajadi, Kota Bandung',
    phone: '0838-5678-1234',
    father_name: 'Ir. Wahyu Pratama',
    father_job: 'Konsultan Arsitek',
    mother_name: 'dr. Ratna Juwita',
    mother_job: 'Dokter Umum',
    parent_phone: '0831-2345-6789',
    previous_school: 'SD Islam Al-Azhar Bandung',
    admission_track: 'Prestasi Non-Akademik',
  }
];

function formatDateIndo(dateStr?: string): string {
  if (!dateStr || dateStr === '-') return '-';
  const clean = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const parts = clean.split('T')[0].split('-');
    const y = parts[0];
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (m >= 0 && m < 12 && !isNaN(d)) {
      return `${d} ${months[m]} ${y}`;
    }
  }
  return clean;
}

function buildStudentOthers(index: number) {
  const profile = STUDENT_PROFILES[index % STUDENT_PROFILES.length];
  const isMale = index === 0 ? true : profile.gender === 'laki-laki';
  const nis = `212207${String(index + 1).padStart(2, '0')}`;
  const nisn = `0072384${String(912 + index).padStart(3, '0')}`;
  const nik = `327104${String(14 + (index % 15)).padStart(2, '0')}${String(1 + (index % 12)).padStart(2, '0')}0800${String(index + 1).padStart(2, '0')}`;
  const birthPlace = profile.birth_place;
  const birthDate = profile.birth_date;
  const birthPlaceDate = `${birthPlace}, ${formatDateIndo(birthDate)}`;

  return {
    nis,
    nisn,
    nik,
    kk_number: `32710401020300${String(index + 1).padStart(2, '0')}`,
    akta_number: `3271-LT-${birthDate.replace(/-/g, '')}-00${String(index + 1).padStart(2, '0')}`,
    birth_place: birthPlace,
    birth_date: birthDate,
    birth_place_date: birthPlaceDate,
    ttl: birthPlaceDate,
    gender: isMale ? 'laki-laki' : 'perempuan',
    religion: profile.religion,
    child_status: 'Anak Kandung',
    child_number: String((index % 3) + 1),
    number_child_in_family: String((index % 3) + 1),
    sibling_count: '2',
    foster_sibling_count: '0',
    adoptive_sibling_count: '0',
    phone: profile.phone,
    address: profile.address,
    rt: '02',
    rw: '05',
    dusun: 'Sukasari',
    kelurahan: 'Gegerkalong',
    kecamatan: 'Kec. Sukasari',
    kabupaten: 'Kota Bandung',
    city: 'Kota Bandung',
    postal_code: '40153',
    kind_of_life: 'Bersama Orang Tua',
    transportation_to_school: 'Sepeda Motor',
    previous_school: profile.previous_school,
    diploma_number: `DN-02/D-SD/13/008${String(7612 + index)}`,
    graduation_year: '2022',
    admission_track: profile.admission_track,
    received_class: '7B',
    received_at: '2022-07-18',
    class_name: 'Kelas 9B',
    father_name: profile.father_name,
    father_job: profile.father_job,
    father_education: 'S1',
    father_income: '6500000',
    father_live_status: 'Masih Hidup',
    mother_name: profile.mother_name,
    mother_job: profile.mother_job,
    mother_education: 'SMA',
    mother_income: '0',
    mother_live_status: 'Masih Hidup',
    parent_phone: profile.parent_phone,
    parent_address: profile.address,
    guardian_name: '-',
    guardian_job: '-',
    guardian_phone: '-',
    guardian_address: '-',
    blood_type: index % 4 === 0 ? 'O' : index % 4 === 1 ? 'A' : index % 4 === 2 ? 'B' : 'AB',
    height: String(155 + (index % 15)),
    weight: String(45 + (index % 15)),
    head_circumference: '54',
    disease: 'Tidak Ada',
    physical_disorder: 'Tidak Ada',
  };
}

export async function seed(knex: Knex): Promise<void> {
  const roleIamAdmin = await db.auth.table("roles").where("code", 'iam|admin').first();
  const roleAdmin = await db.auth.table("roles").where("code", 'kurikulum|admin').first() || await db.auth.table("roles").where("name", 'Admin').first();
  const roleGuru = await db.auth.table("roles").where("code", 'kurikulum|guru').first() || await db.auth.table("roles").where("name", 'Guru').first();
  const roleSiswa = await db.auth.table("roles").where("code", 'kurikulum|siswa').first() || await db.auth.table("roles").where("name", 'Siswa').first();
  const roleLearningSiswa = await db.auth.table("roles").where("code", 'learning|siswa').first();

  const existingUsers = await db.auth.table("users").count('* as count').first();
  if (existingUsers && Number(existingUsers.count) > 0) {
    console.log('Users exist, enriching student biodata and profile fields...');

    await db.auth.table("users")
      .where("username", "admin@00000001")
      .orWhere("name", "Admin Utama")
      .update({ user_type: "Guru" });

    const students = await db.auth.table("users")
      .where("user_type", "Siswa")
      .orderBy("id", "asc");

    for (let index = 0; index < students.length; index++) {
      const student = students[index];
      const name = index === 0 ? 'Muhammad Fauzan Ramadhan' : (student.name.startsWith('Siswa ') ? STUDENT_PROFILES[index % STUDENT_PROFILES.length].name : student.name);
      const others = buildStudentOthers(index);
      const nisn = `0072384${String(912 + index).padStart(3, '0')}`;

      await db.auth.table("users")
        .where("id", student.id)
        .update({
          name,
          username: nisn,
          uuid: nisn,
          others: JSON.stringify(others),
        });

      if (roleSiswa) {
        const hasRole = await db.auth.table("user_roles")
          .where({ user_id: student.id, role_id: roleSiswa.id })
          .first();
        if (!hasRole) {
          await db.auth.table("user_roles").insert({ user_id: student.id, role_id: roleSiswa.id });
        }
      }

      if (roleLearningSiswa) {
        const hasLearningRole = await db.auth.table("user_roles")
          .where({ user_id: student.id, role_id: roleLearningSiswa.id })
          .first();
        if (!hasLearningRole) {
          await db.auth.table("user_roles").insert({ user_id: student.id, role_id: roleLearningSiswa.id });
        }
      }
    }

    const teachers = await db.auth.table("users")
      .where("user_type", "Guru")
      .orderBy("id", "asc");
    for (let index = 0; index < teachers.length; index++) {
      const teacher = teachers[index];
      const isHeadmaster = teacher.name.includes('Suwito');
      const nip = isHeadmaster
        ? '19680312 199303 1 005'
        : `197${6 + (index % 10)}0512 200212 1 0${String(index + 1).padStart(2, '0')}`;
      await db.auth.table("users")
        .where("id", teacher.id)
        .update({ uuid: nip });
    }

    console.log(`Enriched ${students.length} students and ${teachers.length} teachers.`);
    return;
  }

  const password = await bcrypt.hash('password', 10);

  // 1 admin
  const admin = await db.auth.table("users").create({
    username: 'admin@00000001',
    uuid: '00000001',
    name: 'Admin Utama',
    user_type: 'Guru',
    password
  });
  if (roleIamAdmin) {
    await db.auth.table("user_roles").create({ user_id: admin.id, role_id: roleIamAdmin.id });
  }
  if (roleAdmin) {
    await db.auth.table("user_roles").create({ user_id: admin.id, role_id: roleAdmin.id });
  }

  const sampleJobFunctions = ['Guru Utama', 'Wali Kelas', 'TU', 'LH', 'Guru Piket', 'Koordinator Excul'];
  const sampleStatuses = ['PNS', 'PPPK', 'GTT', 'Honorer', 'GTY'];
  const teacherNames = [
    'Drs. Bambang Wijaya, M.Pd.', 'Sri Wahyuni, S.Pd.', 'Ahmad Hidayat, M.Kom.',
    'Endang Setyowati, S.Pd.', 'Dedi Kuswandi, M.Pd.', 'Nurul Aini, S.Pd.I.',
    'Joko Prasetyo, M.T.', 'Rina Suryani, S.Si.', 'Wahyu Setiawan, S.Or.',
    'Lilis Herlina, S.Sn.', 'Agus Suharjo, S.Pd.', 'Ratna Kumalasari, M.Pd.',
    'Hendra Gunawan, S.Kom.', 'Tri Wulandari, S.Pd.', 'Dr. H. Suwito, M.Si.'
  ];

  // 15 guru (uuid = NIP)
  for (let index = 0; index < 15; index++) {
    const jf = sampleJobFunctions[index % sampleJobFunctions.length];
    const st = sampleStatuses[index % sampleStatuses.length];
    const teacherName = teacherNames[index % teacherNames.length];
    const isHeadmaster = teacherName.includes('Suwito');
    const nip = isHeadmaster
      ? '19680312 199303 1 005'
      : `197${6 + (index % 10)}0512 200212 1 0${String(index + 1).padStart(2, '0')}`;
    const actualJf = isHeadmaster ? 'Kepala Sekolah' : jf;

    const user = await db.auth.table("users").create({
      username: `guru@10000001${String(index + 1).padStart(2, '0')}`,
      uuid: nip,
      name: teacherName,
      user_type: 'Guru',
      password,
      others: JSON.stringify({
        status: isHeadmaster ? 'PNS' : st,
        nip,
        phone: `0812-9876-${String(1000 + index)}`,
        job_functions: {
          "1": { name: actualJf },
          "2": { name: actualJf }
        }
      })
    });
    if (roleGuru) {
      await db.auth.table("user_roles").create({ user_id: user.id, role_id: roleGuru.id });
    }
  }

  // 120 siswa (uuid = NISN, others.nis = NIS)
  for (let index = 0; index < 120; index++) {
    const name = index === 0 ? 'Muhammad Fauzan Ramadhan' : STUDENT_PROFILES[index % STUDENT_PROFILES.length].name;
    const nisn = `0072384${String(912 + index).padStart(3, '0')}`;
    const others = buildStudentOthers(index);

    const user = await db.auth.table("users").create({
      username: nisn,
      uuid: nisn,
      name,
      user_type: 'Siswa',
      password,
      others: JSON.stringify(others),
    });

    if (roleSiswa) {
      await db.auth.table("user_roles").create({ user_id: user.id, role_id: roleSiswa.id });
    }
    if (roleLearningSiswa) {
      await db.auth.table("user_roles").create({ user_id: user.id, role_id: roleLearningSiswa.id });
    }
  }
  console.log('Seeded 1 admin, 15 guru (uuid=NIP), 120 siswa (uuid=NISN) with complete biodata!');
}
