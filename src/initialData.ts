/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Mahasiswa, Dosen, MataKuliah, Kelas, Nilai, LogAktivitas, Role } from './types';

export const INITIAL_MAHASISWA: Mahasiswa[] = [
  {
    nim: '240101',
    nama: 'Andi Saputra',
    angkatan: '2024',
    kelas: 'IF-2024-A',
    noHp: '081234567890',
    email: 'andi.saputra@student.id',
  },
  {
    nim: '240102',
    nama: 'Siti Aminah',
    angkatan: '2024',
    kelas: 'IF-2024-A',
    noHp: '081234567891',
    email: 'siti.aminah@student.id',
  },
  {
    nim: '240103',
    nama: 'Rian Hidayat',
    angkatan: '2024',
    kelas: 'IF-2024-A',
    noHp: '081234567892',
    email: 'rian.hidayat@student.id',
  },
  {
    nim: '240104',
    nama: 'Dewi Lestari',
    angkatan: '2024',
    kelas: 'IF-2024-A',
    noHp: '081234567893',
    email: 'dewi.lestari@student.id',
  },
  {
    nim: '240105',
    nama: 'Eko Prasetyo',
    angkatan: '2024',
    kelas: 'IF-2024-A',
    noHp: '081234567894',
    email: 'eko.prasetyo@student.id',
  },
  {
    nim: '240201',
    nama: 'Farhan Ardiansyah',
    angkatan: '2024',
    kelas: 'IF-2024-B',
    noHp: '081234567895',
    email: 'farhan.a@student.id',
  },
  {
    nim: '240202',
    nama: 'Gita Permata',
    angkatan: '2024',
    kelas: 'IF-2024-B',
    noHp: '081234567896',
    email: 'gita.p@student.id',
  },
  {
    nim: '240203',
    nama: 'Hadi Wijaya',
    angkatan: '2024',
    kelas: 'IF-2024-B',
    noHp: '081234567897',
    email: 'hadi.w@student.id',
  },
  {
    nim: '240204',
    nama: 'Indah Cahyani',
    angkatan: '2024',
    kelas: 'IF-2024-B',
    noHp: '081234567898',
    email: 'indah.c@student.id',
  },
  {
    nim: '240205',
    nama: 'Joko Susilo',
    angkatan: '2024',
    kelas: 'IF-2024-B',
    noHp: '081234567899',
    email: 'joko.s@student.id',
  }
];

export const INITIAL_DOSEN: Dosen[] = [
  {
    nidn: '11111',
    nama: 'Dr. Budi Santoso, M.T.',
    bidang: 'Pemrograman & Web',
    email: 'budi.santoso@siakad2026.id'
  },
  {
    nidn: '22222',
    nama: 'Prof. Hermawan, Ph.D.',
    bidang: 'Matematika & Teori Komputasi',
    email: 'hermawan@siakad2026.id'
  },
  {
    nidn: '33333',
    nama: 'Siti Rahma, M.Kom.',
    bidang: 'Basis Data & Sistem Informasi',
    email: 'siti.rahma@siakad2026.id'
  }
];

export const INITIAL_MATAKULIAH: MataKuliah[] = [
  {
    kodeMk: 'MK01',
    namaMk: 'Matematika Diskrit',
    sks: 3,
    semester: 'P1',
    dosenPengampu: '22222'
  },
  {
    kodeMk: 'MK02',
    namaMk: 'Algoritma & Pemrograman',
    sks: 4,
    semester: 'P1',
    dosenPengampu: '11111'
  },
  {
    kodeMk: 'MK03',
    namaMk: 'Basis Data',
    sks: 3,
    semester: 'P2',
    dosenPengampu: '33333'
  },
  {
    kodeMk: 'MK04',
    namaMk: 'Pemrograman Web',
    sks: 4,
    semester: 'P2',
    dosenPengampu: '11111'
  }
];

export const INITIAL_KELAS: Kelas[] = [
  {
    namaKelas: 'IF-2024-A',
    tahunAjaran: '2024/2025',
    kapasitas: 40
  },
  {
    namaKelas: 'IF-2024-B',
    tahunAjaran: '2024/2025',
    kapasitas: 40
  }
];

// Helper to compile final grade letter and status
export const computeGrade = (tugas: number, uts: number, uas: number) => {
  const finalScore = Number((tugas * 0.2 + uts * 0.3 + uas * 0.5).toFixed(1));
  let letter: 'A' | 'B' | 'C' | 'D' | 'E' = 'E';
  if (finalScore >= 85) letter = 'A';
  else if (finalScore >= 70) letter = 'B';
  else if (finalScore >= 55) letter = 'C';
  else if (finalScore >= 45) letter = 'D';

  return {
    nilaiAkhir: finalScore,
    nilaiHuruf: letter,
    status: (letter === 'A' || letter === 'B' || letter === 'C') ? 'Lulus' as const : 'Tidak Lulus' as const
  };
};

export const INITIAL_NILAI: Nilai[] = [
  // Andi Saputra (240101)
  {
    id: 'N01',
    nim: '240101',
    kodeMk: 'MK01', // Mat Dis P1 - Hermawan (22222)
    semester: 'P1',
    dosenNidn: '22222',
    tugas: 85,
    uts: 80,
    uas: 90,
    ...computeGrade(85, 80, 90) // final: 86 (A)
  },
  {
    id: 'N02',
    nim: '240101',
    kodeMk: 'MK02', // Algo P1 - Budi (11111)
    semester: 'P1',
    dosenNidn: '11111',
    tugas: 75,
    uts: 70,
    uas: 80,
    ...computeGrade(75, 70, 80) // final: 76 (B)
  },
  {
    id: 'N03',
    nim: '240101',
    kodeMk: 'MK03', // DB P2 - Siti (33333)
    semester: 'P2',
    dosenNidn: '33333',
    tugas: 90,
    uts: 85,
    uas: 95,
    ...computeGrade(90, 85, 95) // final: 91 (A)
  },
  {
    id: 'N04',
    nim: '240101',
    kodeMk: 'MK04', // Web P2 - Budi (11111)
    semester: 'P2',
    dosenNidn: '11111',
    tugas: 80,
    uts: 78,
    uas: 82,
    ...computeGrade(80, 78, 82) // final: 80.4 (B)
  },

  // Siti Aminah (240102)
  {
    id: 'N05',
    nim: '240102',
    kodeMk: 'MK01',
    semester: 'P1',
    dosenNidn: '22222',
    tugas: 90,
    uts: 95,
    uas: 88,
    ...computeGrade(90, 95, 88) // final: 90.5 (A)
  },
  {
    id: 'N06',
    nim: '240102',
    kodeMk: 'MK02',
    semester: 'P1',
    dosenNidn: '11111',
    tugas: 60,
    uts: 55,
    uas: 50,
    ...computeGrade(60, 55, 50) // final: 53.5 (D) - Tidak Lulus
  },

  // Rian Hidayat (240103)
  {
    id: 'N07',
    nim: '240103',
    kodeMk: 'MK01',
    semester: 'P1',
    dosenNidn: '22222',
    tugas: 40,
    uts: 45,
    uas: 35,
    ...computeGrade(40, 45, 35) // final: 39 (E) - Tidak Lulus
  },
  {
    id: 'N08',
    nim: '240103',
    kodeMk: 'MK02',
    semester: 'P1',
    dosenNidn: '11111',
    tugas: 70,
    uts: 72,
    uas: 75,
    ...computeGrade(70, 72, 75) // final: 73.1 (B)
  },

  // Dewi Lestari (240104)
  {
    id: 'N09',
    nim: '240104',
    kodeMk: 'MK03',
    semester: 'P2',
    dosenNidn: '33333',
    tugas: 82,
    uts: 85,
    uas: 86,
    ...computeGrade(82, 85, 86) // final: 84.9 (B)
  },

  // Farhan Ardiansyah (240201)
  {
    id: 'N10',
    nim: '240201',
    kodeMk: 'MK01',
    semester: 'P1',
    dosenNidn: '22222',
    tugas: 68,
    uts: 70,
    uas: 72,
    ...computeGrade(68, 70, 72) // final: 70.6 (B)
  },
  {
    id: 'N11',
    nim: '240201',
    kodeMk: 'MK02',
    semester: 'P1',
    dosenNidn: '11111',
    tugas: 85,
    uts: 80,
    uas: 88,
    ...computeGrade(85, 80, 88) // final: 85 (A)
  },

  // Gita Permata (240202)
  {
    id: 'N12',
    nim: '240202',
    kodeMk: 'MK01',
    semester: 'P1',
    dosenNidn: '22222',
    tugas: 75,
    uts: 75,
    uas: 75,
    ...computeGrade(75, 75, 75) // final: 75 (B)
  },
  {
    id: 'N13',
    nim: '240202',
    kodeMk: 'MK03',
    semester: 'P2',
    dosenNidn: '33333',
    tugas: 92,
    uts: 90,
    uas: 94,
    ...computeGrade(92, 90, 94) // final: 92.4 (A)
  },

  // Hadi Wijaya (240203)
  {
    id: 'N14',
    nim: '240203',
    kodeMk: 'MK04',
    semester: 'P2',
    dosenNidn: '11111',
    tugas: 58,
    uts: 60,
    uas: 62,
    ...computeGrade(58, 60, 62) // final: 60.6 (C)
  },

  // Indah Cahyani (240204)
  {
    id: 'N15',
    nim: '240204',
    kodeMk: 'MK04',
    semester: 'P2',
    dosenNidn: '11111',
    tugas: 88,
    uts: 85,
    uas: 90,
    ...computeGrade(88, 85, 90) // final: 88.1 (A)
  }
];

export const INITIAL_LOGS: LogAktivitas[] = [
  {
    id: 'L01',
    timestamp: '2026-06-12T09:12:00Z',
    user: 'bagus_admin',
    role: Role.ADMIN,
    aksi: 'Inisialisasi Sistem',
    rincian: 'Sistem diaktifkan untuk Semester Genap 2026 oleh Bagus Setiawan.'
  },
  {
    id: 'L02',
    timestamp: '2026-06-13T14:20:00Z',
    user: 'dosen1',
    role: Role.DOSEN,
    aksi: 'Input Nilai Pemrograman Web',
    rincian: 'Dosen "Dr. Budi Santoso, M.T." memasukkan 3 nilai baru untuk kelas IF-2024-A.'
  },
  {
    id: 'L03',
    timestamp: '2026-06-14T10:05:00Z',
    user: 'bagus_admin',
    role: Role.ADMIN,
    aksi: 'Tambah Mahasiswa Baru',
    rincian: 'Menambahkan data mahasiswa baru Farhan Ardiansyah (NIM 240201) ke Kelas IF-2024-B.'
  }
];
