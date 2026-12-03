import { Knex } from "knex";
import { db } from "@/externals/utils/db";

const SISWA_SECTIONS = [
  {
    name: "Data Umum & Kesiswaan",
    fields: [
      {
        grid: 6,
        type: "text",
        label: "NIS",
        variable: "nis",
        placeholder: "Nomor Induk Siswa"
      },
      {
        grid: 6,
        type: "text",
        label: "NIK (No. KTP/KIA)",
        variable: "nik",
        placeholder: "16 digit NIK siswa"
      },
      {
        grid: 6,
        type: "radio",
        label: "Jenis Kelamin",
        variable: "gender",
        options: [
          { label: "Laki-laki", value: "laki-laki" },
          { label: "Perempuan", value: "perempuan" },
        ]
      },
      {
        grid: 6,
        type: "select",
        label: "Agama",
        variable: "religion",
        options: [
          { label: "Islam", value: "Islam" },
          { label: "Kristen Protestan", value: "Kristen Protestan" },
          { label: "Katolik", value: "Katolik" },
          { label: "Hindu", value: "Hindu" },
          { label: "Buddha", value: "Buddha" },
          { label: "Konghucu", value: "Konghucu" },
        ]
      },
      {
        grid: 6,
        type: "text",
        label: "Tempat Lahir",
        variable: "birth_place",
        placeholder: "Kota / Kabupaten kelahiran"
      },
      {
        grid: 6,
        type: "date",
        label: "Tanggal Lahir",
        variable: "birth_date",
        placeholder: "Tanggal lahir"
      },
      {
        grid: 6,
        type: "select",
        label: "Status dalam Keluarga",
        variable: "child_status",
        options: [
          { label: "Anak Kandung", value: "Anak Kandung" },
          { label: "Anak Tiri", value: "Anak Tiri" },
          { label: "Anak Angkat", value: "Anak Angkat" },
        ]
      },
      {
        grid: 3,
        type: "text",
        label: "Anak ke",
        variable: "number_child_in_family",
        placeholder: "1"
      },
      {
        grid: 3,
        type: "text",
        label: "Jumlah Saudara",
        variable: "sibling_count",
        placeholder: "1"
      },
      {
        grid: 6,
        type: "text",
        label: "No. Handphone Siswa",
        variable: "phone",
        placeholder: "Nomor handphone / WhatsApp"
      },
      {
        grid: 6,
        type: "text",
        label: "No. Kartu Keluarga (KK)",
        variable: "kk_number",
        placeholder: "16 digit Nomor Kartu Keluarga"
      },
      {
        grid: 6,
        type: "text",
        label: "No. Registrasi Akta Lahir",
        variable: "akta_number",
        placeholder: "Nomor registrasi akta kelahiran"
      },
      {
        grid: 12,
        type: "textarea",
        label: "Alamat Rumah",
        variable: "address",
        placeholder: "Nama jalan, nomor rumah"
      },
      {
        grid: 2,
        type: "text",
        label: "RT",
        variable: "rt",
        placeholder: "01"
      },
      {
        grid: 2,
        type: "text",
        label: "RW",
        variable: "rw",
        placeholder: "02"
      },
      {
        grid: 4,
        type: "text",
        label: "Dusun / Lingkungan",
        variable: "dusun",
        placeholder: "Dusun / Kampung"
      },
      {
        grid: 4,
        type: "text",
        label: "Kelurahan / Desa",
        variable: "kelurahan",
        placeholder: "Kelurahan / Desa"
      },
      {
        grid: 4,
        type: "text",
        label: "Kecamatan",
        variable: "kecamatan",
        placeholder: "Kecamatan"
      },
      {
        grid: 4,
        type: "text",
        label: "Kota / Kabupaten",
        variable: "city",
        placeholder: "Kota / Kabupaten"
      },
      {
        grid: 4,
        type: "text",
        label: "Kode Pos",
        variable: "postal_code",
        placeholder: "Kode Pos"
      },
      {
        grid: 6,
        type: "text",
        label: "Tinggal Bersama",
        variable: "kind_of_life",
        placeholder: "Bersama Orang Tua"
      },
      {
        grid: 6,
        type: "text",
        label: "Transportasi ke Sekolah",
        variable: "transportation_to_school",
        placeholder: "Sepeda Motor"
      },
    ]
  },
  {
    name: "Riwayat Pendidikan & Penerimaan",
    fields: [
      {
        grid: 6,
        type: "text",
        label: "Sekolah Asal (SD/MI)",
        variable: "previous_school",
        placeholder: "Nama SD / MI asal"
      },
      {
        grid: 6,
        type: "text",
        label: "No. Ijazah Sebelumnya",
        variable: "diploma_number",
        placeholder: "DN-xx/D-SD/xx/..."
      },
      {
        grid: 4,
        type: "text",
        label: "Tahun Kelulusan SD",
        variable: "graduation_year",
        placeholder: "2022"
      },
      {
        grid: 4,
        type: "text",
        label: "Jalur Pendaftaran",
        variable: "admission_track",
        placeholder: "Zonasi / Prestasi / Afirmasi"
      },
      {
        grid: 4,
        type: "text",
        label: "Diterima di Kelas",
        variable: "received_class",
        placeholder: "7B atau VII"
      },
      {
        grid: 6,
        type: "date",
        label: "Tanggal Diterima di Sekolah",
        variable: "received_at",
        placeholder: "Tanggal diterima"
      },
    ]
  },
  {
    name: "Data Orang Tua Kandung",
    fields: [
      {
        grid: 6,
        type: "text",
        label: "Nama Lengkap Ayah",
        variable: "father_name",
        placeholder: "Nama lengkap ayah kandung"
      },
      {
        grid: 6,
        type: "text",
        label: "Pekerjaan Ayah",
        variable: "father_job",
        placeholder: "Pekerjaan ayah"
      },
      {
        grid: 4,
        type: "text",
        label: "Pendidikan Ayah",
        variable: "father_education",
        placeholder: "SD / SMP / SMA / S1 / S2"
      },
      {
        grid: 4,
        type: "text",
        label: "Penghasilan Ayah",
        variable: "father_income",
        placeholder: "Estimasi pendapatan per bulan"
      },
      {
        grid: 4,
        type: "select",
        label: "Status Ayah",
        variable: "father_live_status",
        options: [
          { label: "Masih Hidup", value: "Masih Hidup" },
          { label: "Meninggal Dunia", value: "Meninggal Dunia" },
        ]
      },
      {
        grid: 6,
        type: "text",
        label: "Nama Lengkap Ibu",
        variable: "mother_name",
        placeholder: "Nama lengkap ibu kandung"
      },
      {
        grid: 6,
        type: "text",
        label: "Pekerjaan Ibu",
        variable: "mother_job",
        placeholder: "Pekerjaan ibu"
      },
      {
        grid: 4,
        type: "text",
        label: "Pendidikan Ibu",
        variable: "mother_education",
        placeholder: "SD / SMP / SMA / S1 / S2"
      },
      {
        grid: 4,
        type: "text",
        label: "Penghasilan Ibu",
        variable: "mother_income",
        placeholder: "Estimasi pendapatan per bulan"
      },
      {
        grid: 4,
        type: "select",
        label: "Status Ibu",
        variable: "mother_live_status",
        options: [
          { label: "Masih Hidup", value: "Masih Hidup" },
          { label: "Meninggal Dunia", value: "Meninggal Dunia" },
        ]
      },
      {
        grid: 6,
        type: "text",
        label: "No. Handphone Orang Tua",
        variable: "parent_phone",
        placeholder: "08xx-xxxx-xxxx"
      },
      {
        grid: 6,
        type: "textarea",
        label: "Alamat Orang Tua",
        variable: "parent_address",
        placeholder: "Alamat orang tua jika berbeda"
      },
    ]
  },
  {
    name: "Data Wali Siswa",
    fields: [
      {
        grid: 6,
        type: "text",
        label: "Nama Lengkap Wali",
        variable: "guardian_name",
        placeholder: "Nama wali siswa (jika ada)"
      },
      {
        grid: 6,
        type: "text",
        label: "Pekerjaan Wali",
        variable: "guardian_job",
        placeholder: "Pekerjaan wali"
      },
      {
        grid: 6,
        type: "text",
        label: "No. Handphone Wali",
        variable: "guardian_phone",
        placeholder: "08xx-xxxx-xxxx"
      },
      {
        grid: 6,
        type: "textarea",
        label: "Alamat Wali",
        variable: "guardian_address",
        placeholder: "Alamat rumah wali"
      },
    ]
  },
  {
    name: "Data Fisik & Kesehatan Siswa",
    fields: [
      {
        grid: 3,
        type: "select",
        label: "Golongan Darah",
        variable: "blood_type",
        options: [
          { label: "A", value: "A" },
          { label: "B", value: "B" },
          { label: "AB", value: "AB" },
          { label: "O", value: "O" },
          { label: "Tidak Tahu", value: "-" },
        ]
      },
      {
        grid: 3,
        type: "text",
        label: "Tinggi Badan (cm)",
        variable: "height",
        placeholder: "160"
      },
      {
        grid: 3,
        type: "text",
        label: "Berat Badan (kg)",
        variable: "weight",
        placeholder: "50"
      },
      {
        grid: 3,
        type: "text",
        label: "Lingkar Kepala (cm)",
        variable: "head_circumference",
        placeholder: "54"
      },
      {
        grid: 6,
        type: "text",
        label: "Riwayat Penyakit",
        variable: "disease",
        placeholder: "Penyakit yang pernah diderita / Tidak ada"
      },
      {
        grid: 6,
        type: "text",
        label: "Kelainan Jasmani",
        variable: "physical_disorder",
        placeholder: "Kelainan jasmani / Tidak ada"
      },
    ]
  }
];

export async function seed(knex: Knex): Promise<void> {
  const existing = await db.auth.table("user_types").first();
  if (existing) {
    // Update existing Siswa sections to ensure schema is always up to date
    await db.auth.table("user_types")
      .where("name", "Siswa")
      .update({ sections: JSON.stringify(SISWA_SECTIONS) });
    return;
  }

  await db.auth.table("user_types").insert([
    {
      name: 'Admin',
      sections: JSON.stringify([])
    },
    {
      name: 'Guru',
      sections: JSON.stringify([
        {
          name: "Data Umum",
          fields: [
            {
              grid: 12,
              type: "textarea",
              label: "alamat",
              variable: "address",
              placeholder: "Alamat rumah lengkap"
            },
            {
              grid: 12,
              type: "text",
              label: "No. Handphone",
              variable: "phone",
              placeholder: "Nomor handphone"
            },
            {
              grid: 4,
              type: "file",
              label: "Tanda Tangan",
              variable: "signature",
              placeholder: "Foto tanda tangan"
            },
          ]
        }
      ])
    },
    {
      name: 'Siswa',
      sections: JSON.stringify(SISWA_SECTIONS)
    },
    {
      name: 'Orang Tua',
      sections: JSON.stringify([])
    }
  ]);
}
