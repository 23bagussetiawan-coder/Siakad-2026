/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Role {
  ADMIN = 'Admin',
  DOSEN = 'Dosen',
  MAHASISWA = 'Mahasiswa'
}

export interface User {
  username: string;
  nama: string;
  role: Role;
  idRef: string; // NIM for Mahasiswa, NIDN for Dosen, or 'admin'
}

export interface Mahasiswa {
  nim: string;
  nama: string;
  angkatan: string;
  kelas: string;
  noHp: string;
  email: string;
  foto?: string; // Base64 or placeholder URL
}

export interface Dosen {
  nidn: string;
  nama: string;
  bidang: string;
  email: string;
}

export interface MataKuliah {
  kodeMk: string;
  namaMk: string;
  sks: number;
  semester: 'P1' | 'P2' | 'P3';
  dosenPengampu: string; // NIDN of Dosen
}

export interface Kelas {
  namaKelas: string;
  tahunAjaran: string;
  kapasitas: number;
}

export interface Nilai {
  id: string;
  nim: string;
  kodeMk: string;
  semester: 'P1' | 'P2' | 'P3';
  dosenNidn: string;
  tugas: number;
  uts: number;
  uas: number;
  nilaiAkhir: number;
  nilaiHuruf: 'A' | 'B' | 'C' | 'D' | 'E';
  status: 'Lulus' | 'Tidak Lulus';
}

export interface LogAktivitas {
  id: string;
  timestamp: string;
  user: string; // username
  role: Role;
  aksi: string;
  rincian: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  connected: boolean;
  lastSynced?: string;
  accessToken?: string;
}
