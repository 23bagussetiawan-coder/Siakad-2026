/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useSiakad } from '../context/SiakadContext';
import { Nilai, Role } from '../types';
import { computeGrade } from '../initialData';
import { Save, BookOpen, User, School, RefreshCw } from 'lucide-react';

interface InputNilaiViewProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const InputNilaiView: React.FC<InputNilaiViewProps> = ({ addToast }) => {
  const {
    mahasiswa,
    dosen,
    matakuliah,
    kelas,
    nilai,
    bulkUpsertNilai,
    currentUser
  } = useSiakad();

  // Dropdown states
  const [selectedKelas, setSelectedKelas] = useState('');
  const [selectedMk, setSelectedMk] = useState('');
  
  // Spreadsheet state for active class
  interface LocalGrade {
    id: string; // empty if new
    nim: string;
    nama: string;
    tugas: string; // using string to allow easy backspacing/typing
    uts: string;
    uas: string;
    nilaiAkhir: number;
    nilaiHuruf: 'A' | 'B' | 'C' | 'D' | 'E';
    status: 'Lulus' | 'Tidak Lulus';
  }

  const [localGrades, setLocalGrades] = useState<LocalGrade[]>([]);

  // Auto select first options on boot or user limitation
  useEffect(() => {
    // If current logged-in role is Dosen, limit Mata Kuliah only to those taught by him!
    let filteredCourses = matakuliah;
    if (currentUser?.role === Role.DOSEN) {
      filteredCourses = matakuliah.filter(mk => mk.dosenPengampu === currentUser.idRef);
    }

    if (kelas.length > 0) setSelectedKelas(kelas[0].namaKelas);
    if (filteredCourses.length > 0) setSelectedMk(filteredCourses[0].kodeMk);
  }, [kelas, matakuliah, currentUser]);

  // Load students and retrieve current saved grades of the selected class/course
  useEffect(() => {
    if (!selectedKelas || !selectedMk) {
      setLocalGrades([]);
      return;
    }

    const currentMk = matakuliah.find(m => m.kodeMk === selectedMk);
    if (!currentMk) return;

    // Filter students belonging to this class
    const classStudents = mahasiswa.filter(m => m.kelas === selectedKelas);

    // Build grid data by matching existing values or initializing zero/empty values
    const gridData: LocalGrade[] = classStudents.map(student => {
      const existing = nilai.find(n => n.nim === student.nim && n.kodeMk === selectedMk);
      
      if (existing) {
        return {
          id: existing.id,
          nim: student.nim,
          nama: student.nama,
          tugas: String(existing.tugas),
          uts: String(existing.uts),
          uas: String(existing.uas),
          nilaiAkhir: existing.nilaiAkhir,
          nilaiHuruf: existing.nilaiHuruf,
          status: existing.status
        };
      } else {
        // Init empty
        const comp = computeGrade(0, 0, 0);
        return {
          id: '',
          nim: student.nim,
          nama: student.nama,
          tugas: '0',
          uts: '0',
          uas: '0',
          ...comp
        };
      }
    });

    setLocalGrades(gridData);
  }, [selectedKelas, selectedMk, mahasiswa, nilai, matakuliah]);

  const activeMk = matakuliah.find(m => m.kodeMk === selectedMk);
  const activeDosen = dosen.find(d => d.nidn === activeMk?.dosenPengampu);

  // Handle cell typing
  const handleInputChange = (nim: string, field: 'tugas' | 'uts' | 'uas', value: string) => {
    // Clean typing value (max 100, digits only or empty)
    let cleaned = value.replace(/[^0-9]/g, '');
    if (cleaned !== '') {
      const num = parseInt(cleaned);
      if (num > 100) cleaned = '100';
    }

    setLocalGrades(prev => prev.map(row => {
      if (row.nim === nim) {
        const updatedRow = { ...row, [field]: cleaned };
        
        // Compute new final marks
        const tVal = parseFloat(updatedRow.tugas) || 0;
        const utVal = parseFloat(updatedRow.uts) || 0;
        const uaVal = parseFloat(updatedRow.uas) || 0;
        const comp = computeGrade(tVal, utVal, uaVal);

        return {
          ...updatedRow,
          ...comp
        };
      }
      return row;
    }));
  };

  const saveGradesToSystem = () => {
    if (localGrades.length === 0) {
      addToast('Tidak ada data nilai mahasiswa untuk disimpan.', 'error');
      return;
    }

    const itemsToSave: Nilai[] = localGrades.map(row => ({
      id: row.id || `N_${row.nim}_${selectedMk}`,
      nim: row.nim,
      kodeMk: selectedMk,
      semester: activeMk?.semester || 'P1',
      dosenNidn: activeMk?.dosenPengampu || '',
      tugas: parseFloat(row.tugas) || 0,
      uts: parseFloat(row.uts) || 0,
      uas: parseFloat(row.uas) || 0,
      nilaiAkhir: row.nilaiAkhir,
      nilaiHuruf: row.nilaiHuruf,
      status: row.status
    }));

    bulkUpsertNilai(itemsToSave);
    addToast(`Pristine! ${itemsToSave.length} Nilai Kelas ${selectedKelas} berhasil disimpan ke basis data!`, 'success');
  };

  // Keyboard shortcut listener for Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveGradesToSystem();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [localGrades, selectedKelas, selectedMk]);

  const getColByGrade = (letter: string) => {
    switch (letter) {
      case 'A': return 'text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 py-1 px-2.5 rounded-md';
      case 'B': return 'text-blue-600 dark:text-blue-400 font-bold bg-blue-500/10 py-1 px-2.5 rounded-md';
      case 'C': return 'text-amber-600 dark:text-amber-400 font-bold bg-yellow-500/10 py-1 px-2.5 rounded-md';
      case 'D': return 'text-orange-600 dark:text-orange-400 font-bold bg-orange-500/10 py-1 px-2.5 rounded-md';
      default: return 'text-rose-600 dark:text-rose-400 font-bold bg-rose-500/10 py-1 px-2.5 rounded-md';
    }
  };

  // Filters for Dosen limitations
  const filteredCourses = currentUser?.role === Role.DOSEN
    ? matakuliah.filter(mk => mk.dosenPengampu === currentUser.idRef)
    : matakuliah;

  return (
    <div className="space-y-6">

      {/* Selectors card */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">Seleksi Kelas & Mata Kuliah</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <School className="w-3.5 h-3.5" /> Kelas
            </label>
            <select
              id="kelas-select"
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="w-full p-2.5 glass-input rounded-xl text-xs font-semibold focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {kelas.map(k => (
                <option key={k.namaKelas} value={k.namaKelas} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">{k.namaKelas} ({k.tahunAjaran})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Mata Kuliah
            </label>
            <select
              id="mk-select"
              value={selectedMk}
              onChange={(e) => setSelectedMk(e.target.value)}
              className="w-full p-2.5 glass-input rounded-xl text-xs font-semibold focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {filteredCourses.map(mk => (
                <option key={mk.kodeMk} value={mk.kodeMk} className="bg-slate-900 text-white dark:bg-slate-900 dark:text-white light:bg-white light:text-slate-900">{mk.kodeMk} - {mk.namaMk} ({mk.sks} SKS)</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              Semester
            </label>
            <div className="p-2.5 bg-white/5 border border-white/10 dark:border-slate-800 rounded-xl text-xs font-bold text-indigo-600 dark:text-cyan-400">
              {activeMk?.semester === 'P1' ? 'P1 (Semester 1)' : activeMk?.semester === 'P2' ? 'P2 (Semester 2)' : 'P3 (Semester 3)'}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Dosen Pengampu
            </label>
            <div className="p-2.5 bg-white/5 border border-white/10 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
              {activeDosen?.nama || 'Belum Ditentukan'}
            </div>
          </div>
        </div>
      </div>

      {/* Spreadsheet grid */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Spreadsheet Mini Input</h3>
            <p className="text-xs text-slate-500">Bobot nilai: Tugas (20%), UTS (30%), UAS (50%). Klik cell nilai untuk mengarang nilai live.</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-white/5 text-slate-500 dark:text-slate-400 py-1.5 px-3 rounded-lg border border-white/5 font-bold hidden md:inline-block">
              PENTING: Tekan <span className="text-indigo-600 font-extrabold dark:text-cyan-400">Ctrl + S</span> untuk simpan cepat
            </span>
            <button
              onClick={saveGradesToSystem}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer active:scale-95 transition-transform border-none"
            >
              <Save className="w-4 h-4" />
              Simpan Semua Nilai
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-white/10 dark:border-slate-800/80 rounded-2xl">
          <table className="w-full text-left table-fixed min-w-[700px]">
            <thead>
              <tr className="glass-th text-slate-400 dark:text-slate-300 border-b border-white/10 text-[10.5px] font-bold uppercase tracking-wider rounded-t-xl">
                <th className="py-3 px-4 w-[60px]">No</th>
                <th className="py-3 px-4 w-[110px]">NIM</th>
                <th className="py-3 px-4 w-[240px]">Nama Mahasiswa</th>
                <th className="py-3 px-4 w-[110px]">Tugas (20%)</th>
                <th className="py-3 px-4 w-[110px]">UTS (30%)</th>
                <th className="py-3 px-4 w-[110px]">UAS (50%)</th>
                <th className="py-3 px-4 w-[110px]">Nilai Akhir</th>
                <th className="py-3 px-4 w-[90px]">Huruf</th>
                <th className="py-3 px-4 w-[120px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 dark:divide-slate-800/40 text-xs">
              {localGrades.length > 0 ? (
                localGrades.map((row, idx) => (
                  <tr key={row.nim} className="glass-tr transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300">{row.nim}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-100 truncate pr-4">{row.nama}</td>
                    
                    {/* Tugas cell */}
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={row.tugas}
                        onChange={(e) => handleInputChange(row.nim, 'tugas', e.target.value)}
                        className="w-18 p-1.5 text-center font-bold glass-input rounded-lg text-xs"
                      />
                    </td>

                    {/* UTS cell */}
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={row.uts}
                        onChange={(e) => handleInputChange(row.nim, 'uts', e.target.value)}
                        className="w-18 p-1.5 text-center font-bold glass-input rounded-lg text-xs"
                      />
                    </td>

                    {/* UAS cell */}
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={row.uas}
                        onChange={(e) => handleInputChange(row.nim, 'uas', e.target.value)}
                        className="w-18 p-1.5 text-center font-bold glass-input rounded-lg text-xs"
                      />
                    </td>

                    <td className="py-3.5 px-4 font-extrabold text-indigo-600 dark:text-cyan-400">{row.nilaiAkhir}</td>
                    <td className="py-3.5 px-4">
                      <span className={getColByGrade(row.nilaiHuruf)}>
                        {row.nilaiHuruf}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      <span className={row.status === 'Lulus' ? 'text-emerald-500' : 'text-rose-500'}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-medium">
                    Tidak ada siswa terdaftar di Kelas {selectedKelas} ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
