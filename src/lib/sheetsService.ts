/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Mahasiswa, Dosen, MataKuliah, Kelas, Nilai, LogAktivitas } from '../types';

export class GoogleSheetsService {
  private static async apiCall(url: string, method: string, token: string, body?: any) {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    const options: RequestInit = {
      method,
      headers
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const res = await fetch(url, options);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Google Sheets API Error (${res.status}): ${errText}`);
    }
    return res.json();
  }

  // Create a brand new Spreadsheet in Google Drive
  static async createSpreadsheet(token: string, title: string): Promise<{ id: string; url: string }> {
    const url = 'https://sheets.googleapis.com/v4/spreadsheets';
    const body = {
      properties: {
        title: title || 'SIAKAD_2026_Bagus_Setiawan'
      }
    };
    const result = await this.apiCall(url, 'POST', token, body);
    return {
      id: result.spreadsheetId,
      url: result.spreadsheetUrl
    };
  }

  // Set up all necessary Sheet tabs with correct headers
  static async initializeSheets(token: string, spreadsheetId: string): Promise<void> {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`;
    
    // First, let's create the sheets (we'll fetch spreadsheet metadata to see which sheets exist)
    const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`;
    const metaResult = await this.apiCall(metaUrl, 'GET', token);
    const existingTitles = metaResult.sheets?.map((s: any) => s.properties.title) || [];

    const sheetsToCreate = ['Mahasiswa', 'Dosen', 'MataKuliah', 'Kelas', 'Nilai', 'LogAktivitas'];
    const requests: any[] = [];

    for (const title of sheetsToCreate) {
      if (!existingTitles.includes(title)) {
        requests.push({
          addSheet: {
            properties: { title }
          }
        });
      }
    }

    if (requests.length > 0) {
      await this.apiCall(url, 'POST', token, { requests });
    }

    // Now populate headers
    await this.writeHeaders(token, spreadsheetId);
  }

  static async writeHeaders(token: string, spreadsheetId: string) {
    const rangesData = [
      {
        range: 'Mahasiswa!A1:F1',
        values: [['nim', 'nama', 'angkatan', 'kelas', 'noHp', 'email']]
      },
      {
        range: 'Dosen!A1:D1',
        values: [['nidn', 'nama', 'bidang', 'email']]
      },
      {
        range: 'MataKuliah!A1:E1',
        values: [['kodeMk', 'namaMk', 'sks', 'semester', 'dosenPengampu']]
      },
      {
        range: 'Kelas!A1:C1',
        values: [['namaKelas', 'tahunAjaran', 'kapasitas']]
      },
      {
        range: 'Nilai!A1:K1',
        values: [['id', 'nim', 'kodeMk', 'semester', 'dosenNidn', 'tugas', 'uts', 'uas', 'nilaiAkhir', 'nilaiHuruf', 'status']]
      },
      {
        range: 'LogAktivitas!A1:F1',
        values: [['id', 'timestamp', 'user', 'role', 'aksi', 'rincian']]
      }
    ];

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
    await this.apiCall(url, 'POST', token, {
      valueInputOption: 'USER_ENTERED',
      data: rangesData
    });
  }

  // Push all local tables to Google Sheets in bulk
  static async pushAllData(
    token: string,
    spreadsheetId: string,
    data: {
      mahasiswa: Mahasiswa[];
      dosen: Dosen[];
      matakuliah: MataKuliah[];
      kelas: Kelas[];
      nilai: Nilai[];
      logs: LogAktivitas[];
    }
  ): Promise<void> {
    const rangesData = [
      {
        range: 'Mahasiswa!A2:F500',
        values: data.mahasiswa.map(m => [m.nim, m.nama, m.angkatan, m.kelas, m.noHp, m.email])
      },
      {
        range: 'Dosen!A2:D500',
        values: data.dosen.map(d => [d.nidn, d.nama, d.bidang, d.email])
      },
      {
        range: 'MataKuliah!A2:E500',
        values: data.matakuliah.map(mk => [mk.kodeMk, mk.namaMk, mk.sks, mk.semester, mk.dosenPengampu])
      },
      {
        range: 'Kelas!A2:C500',
        values: data.kelas.map(k => [k.namaKelas, k.tahunAjaran, k.kapasitas])
      },
      {
        range: 'Nilai!A2:K500',
        values: data.nilai.map(n => [n.id, n.nim, n.kodeMk, n.semester, n.dosenNidn, n.tugas, n.uts, n.uas, n.nilaiAkhir, n.nilaiHuruf, n.status])
      },
      {
        range: 'LogAktivitas!A2:F1000',
        values: data.logs.map(l => [l.id, l.timestamp, l.user, l.role, l.aksi, l.rincian])
      }
    ];

    // Clear old data ranges first to avoid leftovers
    const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchClear`;
    await this.apiCall(clearUrl, 'POST', token, {
      ranges: [
        'Mahasiswa!A2:F1000',
        'Dosen!A2:D1000',
        'MataKuliah!A2:E1000',
        'Kelas!A2:C1000',
        'Nilai!A2:K1000',
        'LogAktivitas!A2:F5000'
      ]
    });

    // Write new values
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
    await this.apiCall(updateUrl, 'POST', token, {
      valueInputOption: 'USER_ENTERED',
      data: rangesData.filter(r => r.values.length > 0)
    });
  }

  // Fetch Excel / Sheets records from Google Sheets
  static async pullAllData(token: string, spreadsheetId: string): Promise<{
    mahasiswa: Mahasiswa[];
    dosen: Dosen[];
    matakuliah: MataKuliah[];
    kelas: Kelas[];
    nilai: Nilai[];
    logs: LogAktivitas[];
  } | null> {
    const ranges = [
      'Mahasiswa!A2:F500',
      'Dosen!A2:D500',
      'MataKuliah!A2:E500',
      'Kelas!A2:C500',
      'Nilai!A2:K500',
      'LogAktivitas!A2:F1000'
    ];
    
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?ranges=${ranges.join('&ranges=')}`;
    const result = await this.apiCall(url, 'GET', token);
    const valueRanges = result.valueRanges || [];

    const getRows = (index: number) => valueRanges[index]?.values || [];

    const parseNumber = (val: any) => isNaN(Number(val)) ? 0 : Number(val);

    const mRows = getRows(0);
    const mahasiswa: Mahasiswa[] = mRows.map((row: any) => ({
      nim: String(row[0] || ''),
      nama: String(row[1] || ''),
      angkatan: String(row[2] || ''),
      kelas: String(row[3] || ''),
      noHp: String(row[4] || ''),
      email: String(row[5] || '')
    })).filter((m: Mahasiswa) => m.nim);

    const dRows = getRows(1);
    const dosen: Dosen[] = dRows.map((row: any) => ({
      nidn: String(row[0] || ''),
      nama: String(row[1] || ''),
      bidang: String(row[2] || ''),
      email: String(row[3] || '')
    })).filter((d: Dosen) => d.nidn);

    const mkRows = getRows(2);
    const matakuliah: MataKuliah[] = mkRows.map((row: any) => ({
      kodeMk: String(row[0] || ''),
      namaMk: String(row[1] || ''),
      sks: parseNumber(row[2]),
      semester: (row[3] === 'P1' || row[3] === 'P2' || row[3] === 'P3') ? row[3] : 'P1',
      dosenPengampu: String(row[4] || '')
    })).filter((mk: MataKuliah) => mk.kodeMk);

    const kRows = getRows(3);
    const kelas: Kelas[] = kRows.map((row: any) => ({
      namaKelas: String(row[0] || ''),
      tahunAjaran: String(row[1] || ''),
      kapasitas: parseNumber(row[2])
    })).filter((k: Kelas) => k.namaKelas);

    const nRows = getRows(4);
    const nilai: Nilai[] = nRows.map((row: any) => ({
      id: String(row[0] || ''),
      nim: String(row[1] || ''),
      kodeMk: String(row[2] || ''),
      semester: (row[3] === 'P1' || row[3] === 'P2' || row[3] === 'P3') ? row[3] : 'P1',
      dosenNidn: String(row[4] || ''),
      tugas: parseNumber(row[5]),
      uts: parseNumber(row[6]),
      uas: parseNumber(row[7]),
      nilaiAkhir: parseNumber(row[8]),
      nilaiHuruf: (row[9] || 'E') as any,
      status: (row[10] || 'Tidak Lulus') as any
    })).filter((n: Nilai) => n.id);

    const logRows = getRows(5);
    const logs: LogAktivitas[] = logRows.map((row: any) => ({
      id: String(row[0] || ''),
      timestamp: String(row[1] || ''),
      user: String(row[2] || ''),
      role: (row[3] || 'Admin') as any,
      aksi: String(row[4] || ''),
      rincian: String(row[5] || '')
    })).filter((l: LogAktivitas) => l.id);

    return { mahasiswa, dosen, matakuliah, kelas, nilai, logs };
  }
}
