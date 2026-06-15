/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { useSiakad } from '../context/SiakadContext';
import { Nilai, Role } from '../types';
import { computeGrade } from '../initialData';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  FileJson,
  Printer,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square,
  Edit,
  X,
  XSquare,
  CheckCircle,
  TrendingUp,
  SlidersHorizontal
} from 'lucide-react';

interface TabelNilaiViewProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const TabelNilaiView: React.FC<TabelNilaiViewProps> = ({ addToast }) => {
  const {
    mahasiswa,
    dosen,
    matakuliah,
    nilai,
    bulkUpsertNilai,
    deleteNilai,
    currentUser
  } = useSiakad();

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKelas, setFilterKelas] = useState('All');
  const [filterMk, setFilterMk] = useState('All');
  const [filterSemester, setFilterSemester] = useState('All');
  const [filterDosen, setFilterDosen] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Checkbox multi selection for Bulk Action
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Bulk values to apply
  const [bulkTugas, setBulkTugas] = useState('');
  const [bulkUts, setBulkUts] = useState('');
  const [bulkUas, setBulkUas] = useState('');

  // Auto focus search field from global keyword shortcut Ctrl+F
  useEffect(() => {
    const handleSearchShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const el = document.getElementById('table-global-search');
        if (el) el.focus();
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  // Filter unique lists for dropdown selectors
  const kelasList = Array.from(new Set(mahasiswa.map(m => m.kelas).filter(Boolean)));
  const mkList = Array.from(new Set(matakuliah.map(mk => mk.kodeMk).filter(Boolean)));
  const dosenList = Array.from(new Set(dosen.map(ds => ds.nidn).filter(Boolean)));

  // Master Filter Engine
  const getFilteredNilai = () => {
    return nilai.filter(n => {
      const student = mahasiswa.find(m => m.nim === n.nim);
      const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
      const dsn = dosen.find(d => d.nidn === n.dosenNidn);

      if (!student) return false;

      // Global Search
      const searchMatch =
        student.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.nim.includes(searchQuery);

      if (!searchMatch) return false;

      // Class filter
      if (filterKelas !== 'All' && student.kelas !== filterKelas) return false;

      // Course filter
      if (filterMk !== 'All' && n.kodeMk !== filterMk) return false;

      // Semester filter
      if (filterSemester !== 'All' && n.semester !== filterSemester) return false;

      // Dosen filter
      if (filterDosen !== 'All' && n.dosenNidn !== filterDosen) return false;

      // Status filter
      if (filterStatus !== 'All' && n.status !== filterStatus) return false;

      return true;
    });
  };

  const filteredNilai = getFilteredNilai();

  // Slice for pagination
  const totalRecords = filteredNilai.length;
  const totalPages = Math.ceil(totalRecords / recordsPerPage) || 1;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const paginatedNilai = filteredNilai.slice(indexOfFirstRecord, indexOfLastRecord);

  // Auto reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]); // Clear selection too on filters change
  }, [searchQuery, filterKelas, filterMk, filterSemester, filterDosen, filterStatus, recordsPerPage]);

  const toggleSelectId = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const listOnPage = paginatedNilai.map(n => n.id);
    const allSelectedOnPage = listOnPage.every(id => selectedIds.includes(id));

    if (allSelectedOnPage) {
      // Unselect all on current page
      setSelectedIds(prev => prev.filter(id => !listOnPage.includes(id)));
    } else {
      // Select all on current page
      setSelectedIds(prev => Array.from(new Set([...prev, ...listOnPage])));
    }
  };

  const handleBulkEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;

    const modifiedNilai: Nilai[] = nilai
      .filter(n => selectedIds.includes(n.id))
      .map(n => {
        const revisedTugas = bulkTugas !== '' ? parseFloat(bulkTugas) : n.tugas;
        const revisedUts = bulkUts !== '' ? parseFloat(bulkUts) : n.uts;
        const revisedUas = bulkUas !== '' ? parseFloat(bulkUas) : n.uas;
        const comp = computeGrade(revisedTugas, revisedUts, revisedUas);

        return {
          ...n,
          tugas: revisedTugas,
          uts: revisedUts,
          uas: revisedUas,
          ...comp
        };
      });

    bulkUpsertNilai(modifiedNilai);
    addToast(`Sukses! ${modifiedNilai.length} records data nilai berhasil dimass-update bersama-sama!`, 'success');
    setIsBulkModalOpen(false);
    setSelectedIds([]);
    setBulkTugas('');
    setBulkUts('');
    setBulkUas('');
  };

  // CSV Export Engine
  const exportToCSV = () => {
    const headers = 'No,NIM,Nama,Kelas,Matkul,Semester,Dosen,Tugas,UTS,UAS,Akhir,Huruf,Status\n';
    const rows = filteredNilai.map((n, idx) => {
      const student = mahasiswa.find(m => m.nim === n.nim);
      const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
      const dsn = dosen.find(d => d.nidn === n.dosenNidn);
      return `"${idx+1}","${n.nim}","${student?.nama || ''}","${student?.kelas || ''}","${mk?.namaMk || n.kodeMk}","${n.semester}","${dsn?.nama || n.dosenNidn}","${n.tugas}","${n.uts}","${n.uas}","${n.nilaiAkhir}","${n.nilaiHuruf}","${n.status}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SIAKAD_2026_Nilai_Export.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Eksport File CSV berhasil terunduh.', 'success');
  };

  // Excel (.xlsx-compatible) Export Engine (XML-based pristine)
  const exportToExcel = () => {
    const fileTitle = 'SIAKAD_2026_Nilai_Sheet';
    let xml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Nilai Mahasiswa</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          table { border-collapse: collapse; }
          th { background-color: #4f46e5; color: #ffffff; font-weight: bold; padding: 6px; border: 1px solid #ccc; }
          td { border: 1px solid #ccc; padding: 6px; }
        </style>
      </head>
      <body>
        <h3>SIAKAD 2026 – by Bagus Setiawan</h3>
        <h4>LAPORAN REKAPITULASI DATA NILAI MAHASISWA</h4>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>NIM</th>
              <th>Nama Mahasiswa</th>
              <th>Kelas</th>
              <th>Mata Kuliah</th>
              <th>Semester</th>
              <th>Dosen Pengampu</th>
              <th>Tugas</th>
              <th>UTS</th>
              <th>UAS</th>
              <th>Nilai Akhir</th>
              <th>Huruf</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>`;

    filteredNilai.forEach((n, idx) => {
      const student = mahasiswa.find(m => m.nim === n.nim);
      const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
      const dsn = dosen.find(d => d.nidn === n.dosenNidn);

      xml += `
        <tr>
          <td>${idx + 1}</td>
          <td>'${n.nim}</td>
          <td>${student?.nama || ''}</td>
          <td>${student?.kelas || ''}</td>
          <td>${mk?.namaMk || n.kodeMk}</td>
          <td>${n.semester}</td>
          <td>${dsn?.nama || n.dosenNidn}</td>
          <td>${n.tugas}</td>
          <td>${n.uts}</td>
          <td>${n.uas}</td>
          <td>${n.nilaiAkhir}</td>
          <td>${n.nilaiHuruf}</td>
          <td>${n.status}</td>
        </tr>`;
    });

    xml += `</tbody></table></body></html>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileTitle}.xls`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Eksport File Excel (.xls) berhasil terunduh.', 'success');
  };

  const getColByGrade = (letter: string) => {
    switch (letter) {
      case 'A': return 'text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 py-0.5 px-2 rounded';
      case 'B': return 'text-blue-600 dark:text-blue-400 font-bold bg-blue-500/10 py-0.5 px-2 rounded';
      case 'C': return 'text-amber-600 dark:text-amber-400 font-bold bg-yellow-500/10 py-0.5 px-2 rounded';
      case 'D': return 'text-orange-600 dark:text-orange-400 font-bold bg-orange-500/10 py-0.5 px-2 rounded';
      default: return 'text-rose-600 dark:text-rose-400 font-bold bg-rose-500/10 py-0.5 px-2 rounded';
    }
  };

  const handlePrint = () => {
    window.print();
    addToast('Membuka dialog pencetakan printer/PDF standar rapi.', 'success');
  };  return (
    <div className="space-y-6">

      {/* Advanced Filter Layout panel */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-indigo-550 dark:text-cyan-400" />
          Filter Multi-level & Pencarian Data
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          
          {/* Global Search text input */}
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="table-global-search"
              type="text"
              placeholder="Cari NIM atau Nama... (Ctrl+F)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 glass-input rounded-xl text-xs font-semibold"
            />
          </div>

          {/* Kelas list filter */}
          <div>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full p-2 glass-input rounded-xl text-xs font-semibold cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semua Kelas</option>
              {kelasList.map(v => <option key={v} value={v} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">{v}</option>)}
            </select>
          </div>

          {/* Matkul list filter */}
          <div>
            <select
              value={filterMk}
              onChange={(e) => setFilterMk(e.target.value)}
              className="w-full p-2 glass-input rounded-xl text-xs font-semibold cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semua Matkul</option>
              {mkList.map(v => {
                const item = matakuliah.find(m => m.kodeMk === v);
                return <option key={v} value={v} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">{item?.namaMk || v}</option>;
              })}
            </select>
          </div>

          {/* Semester list filter */}
          <div>
            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="w-full p-2 glass-input rounded-xl text-xs font-semibold cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semua Semester</option>
              <option value="P1" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semester P1</option>
              <option value="P2" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semester P2</option>
              <option value="P3" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semester P3</option>
            </select>
          </div>

          {/* Status list filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full p-2 glass-input rounded-xl text-xs font-semibold cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Semua Status</option>
              <option value="Lulus" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Lulus</option>
              <option value="Tidak Lulus" className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">Tidak Lulus</option>
            </select>
          </div>

        </div>
      </div>

      {/* Action button triggers for export tools */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 glass-panel rounded-3xl shadow-sm">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xs text-slate-400">EKSPOR REKAP:</span>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-1.5 p-2.5 px-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-450 font-bold text-xs rounded-xl cursor-pointer border border-emerald-500/15"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Excel (.xlsx)
          </button>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 p-2.5 px-4 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl cursor-pointer border border-blue-500/15"
          >
            <Download className="w-4 h-4" />
            CSV File
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 p-2.5 px-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-650 dark:text-indigo-400 font-bold text-xs rounded-xl cursor-pointer border border-indigo-500/15"
          >
            <Printer className="w-4 h-4" />
            Print Rapi
          </button>
        </div>

        {/* Change rows quantity page */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-400 text-xs">Tampikan data:</span>
          <select
            value={recordsPerPage}
            onChange={(e) => setRecordsPerPage(parseInt(e.target.value))}
            className="p-1.5 px-3 glass-input rounded-xl text-xs font-bold cursor-pointer"
          >
            <option value={10} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">10</option>
            <option value={25} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">25</option>
            <option value={50} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">50</option>
            <option value={100} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">100</option>
          </select>
        </div>
      </div>

      {/* Main Table view */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm relative overflow-hidden">
        
        {/* Printable Kop Universitas (Only visible when printing) */}
        <div className="hidden print:block text-center mb-8 border-b-2 border-double border-slate-900 pb-4">
          <h2 className="text-xl font-black uppercase tracking-wider">UNIVERSITAS INFORMASI AKADEMIK SAKAD 2026</h2>
          <p className="text-xs text-slate-500">Jl. Teknologi Canggih No. 2026, Surakarta | Email: info@siakad2026.ac.id | Telp: (0271) 20262026</p>
          <div className="mt-4 font-bold text-sm tracking-wide text-indigo-900">REKAPITULASI TRANSKRIP NILAI MAHASISWA</div>
          <div className="text-[10px] text-slate-400 mt-1">Dicetak oleh: {currentUser?.nama || 'Bagus Setiawan'} | Tanggal: {new Date().toLocaleDateString('id-ID')}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="glass-th text-[10.5px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider">
                
                {/* Checkbox column (hidden when printing) */}
                <th className="py-3 px-4 w-[40px] print:hidden">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                    {paginatedNilai.every(n => selectedIds.includes(n.id)) ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>

                <th className="py-3 px-4 w-[60px]">No</th>
                <th className="py-3 px-4">NIM</th>
                <th className="py-3 px-4">Nama Lengkap</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">Matakuliah</th>
                <th className="py-3 px-4">SKS</th>
                <th className="py-3 px-4">Smt</th>
                <th className="py-3 px-3">Tugas</th>
                <th className="py-3 px-3">UTS</th>
                <th className="py-3 px-3">UAS</th>
                <th className="py-3 px-4">Akhir</th>
                <th className="py-3 px-4">Huruf</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
              {paginatedNilai.length > 0 ? (
                paginatedNilai.map((n, idx) => {
                  const student = mahasiswa.find(m => m.nim === n.nim);
                  const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
                  const dsn = dosen.find(d => d.nidn === n.dosenNidn);

                  return (
                    <tr key={n.id} className="text-xs glass-tr transition-colors">
                      
                      {/* Checkbox item */}
                      <td className="py-4 px-4 print:hidden">
                        <button onClick={() => toggleSelectId(n.id)} className="text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer">
                          {selectedIds.includes(n.id) ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-semibold">{indexOfFirstRecord + idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300">{n.nim}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{student?.nama || 'Unknown'}</td>
                      <td className="py-3.5 px-4"><span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold rounded text-[10px]">{student?.kelas || ''}</span></td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-350 truncate max-w-[120px]" title={mk?.namaMk}>{mk?.namaMk || n.kodeMk}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-semibold">{mk?.sks || 3}</td>
                      <td className="py-3.5 px-4 text-slate-500">{n.semester}</td>
                      <td className="py-3.5 px-3 text-slate-500">{n.tugas}</td>
                      <td className="py-3.5 px-3 text-slate-500">{n.uts}</td>
                      <td className="py-3.5 px-3 text-slate-500">{n.uas}</td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">{n.nilaiAkhir}</td>
                      <td className="py-3.5 px-4">
                        <span className={getColByGrade(n.nilaiHuruf)}>
                          {n.nilaiHuruf}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold">
                        <span className={n.status === 'Lulus' ? 'text-emerald-500' : 'text-rose-500'}>
                          {n.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={14} className="py-12 text-center text-slate-400 font-semibold">
                    Tidak ada rekaman nilai mahasiswa yang cocok dengan filter yang dipilih.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination links */}
        <div className="flex items-center justify-between mt-6 pt-5 border-t border-slate-50 dark:border-slate-800/50 print:hidden">
          <p className="text-[11px] text-slate-500">
            Menampilkan data <span className="font-bold text-slate-700 dark:text-slate-300">{indexOfFirstRecord + 1}</span> sampai <span className="font-bold text-slate-700 dark:text-slate-300">{Math.min(indexOfLastRecord, totalRecords)}</span> dari <span className="font-bold text-slate-700 dark:text-slate-300">{totalRecords}</span> entri.
          </p>

          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage(v => Math.max(v - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 px-3 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-slate-500 text-xs font-bold rounded-lg transition hover:bg-slate-50"
            >
              Prev
            </button>
            <button
              onClick={() => setCurrentPage(v => Math.min(v + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 px-3 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-slate-500 text-xs font-bold rounded-lg transition hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Tilted bottom Bulk Floating Panel Action bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-2xl print:hidden animate-bounce-subtle">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <CheckCircle className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">{selectedIds.length} Data Terpilih</p>
              <p className="text-[10px] text-slate-400">Klik Bulk Edit untuk merubah serentak.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsBulkModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 text-white hover:opacity-95 text-xs font-bold rounded-xl shadow-md cursor-pointer transition-transform"
            >
              Bulk Edit Nilai
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="p-2 border border-slate-800 text-slate-400 font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bulk Edit Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-w-sm w-full relative">
            <button
              onClick={() => setIsBulkModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-2">Mass Edit data Nilai</h3>
            <p className="text-[11px] text-slate-400 mb-5">Biarkan field kosong jika nilai pada bagian tersebut tidak ingin diganti.</p>

            <form onSubmit={handleBulkEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Tugas (20%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Isi 0-100"
                  value={bulkTugas}
                  onChange={(e) => setBulkTugas(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">UTS (30%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Isi 0-100"
                  value={bulkUts}
                  onChange={(e) => setBulkUts(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">UAS (50%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Isi 0-100"
                  value={bulkUas}
                  onChange={(e) => setBulkUas(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 text-xs font-bold rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white hover:opacity-95 text-xs font-bold rounded-lg shadow-md cursor-pointer"
                >
                  Terapkan Bulk Edit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
