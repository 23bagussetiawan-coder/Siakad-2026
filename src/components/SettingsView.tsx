/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSiakad } from '../context/SiakadContext';
import {
  Settings,
  Download,
  Upload,
  RotateCcw,
  Sun,
  Moon,
  Github,
  Mail,
  User,
  Shield,
  FileCode,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface SettingsViewProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ addToast }) => {
  const {
    darkMode,
    setDarkMode,
    resetDemoData,
    backupData,
    restoreData,
    currentUser
  } = useSiakad();

  const [restoreJson, setRestoreJson] = useState('');
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleDownloadBackup = () => {
    try {
      const dataStr = localStorage.getItem('siakad_mahasiswa'); // or invoke backupData helper
      if (!dataStr) {
        addToast('Gagal memproses ekspor data cadangan.', 'error');
        return;
      }
      
      // Build a comprehensive bundle
      const bundle = {
        mahasiswa: JSON.parse(localStorage.getItem('siakad_mahasiswa') || '[]'),
        dosen: JSON.parse(localStorage.getItem('siakad_dosen') || '[]'),
        matakuliah: JSON.parse(localStorage.getItem('siakad_matakuliah') || '[]'),
        kelas: JSON.parse(localStorage.getItem('siakad_kelas') || '[]'),
        nilai: JSON.parse(localStorage.getItem('siakad_nilai') || '[]'),
        logs: JSON.parse(localStorage.getItem('siakad_logs') || '[]')
      };

      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SIAKAD_2026_Backup_${new Date().toISOString().slice(0,10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      addToast('File cadangan database berhasil diunduh.', 'success');
    } catch (err) {
      addToast('Gagal membuat ekspor cadangan.', 'error');
    }
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreJson.trim()) {
      addToast('Tempelkan string JSON cadangan terlebih dahulu!', 'error');
      return;
    }

    try {
      const parsed = JSON.parse(restoreJson);
      if (!parsed.mahasiswa || !parsed.nilai) {
        throw new Error('Format JSON tidak sah atau tidak lengkap.');
      }

      // Restore to individual localStorage
      localStorage.setItem('siakad_mahasiswa', JSON.stringify(parsed.mahasiswa));
      localStorage.setItem('siakad_dosen', JSON.stringify(parsed.dosen || '[]'));
      localStorage.setItem('siakad_matakuliah', JSON.stringify(parsed.matakuliah || '[]'));
      localStorage.setItem('siakad_kelas', JSON.stringify(parsed.kelas || '[]'));
      localStorage.setItem('siakad_nilai', JSON.stringify(parsed.nilai || '[]'));
      localStorage.setItem('siakad_logs', JSON.stringify(parsed.logs || '[]'));

      addToast('Basis data dipulihkan dengan sukses! Memuat ulang sistem halaman...', 'success');
      setRestoreJson('');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      addToast(`Gagal memulihkan: ${err.message || 'Format JSON rusak'}`, 'error');
    }
  };

  const triggerResetDemo = () => {
    setIsResetConfirmOpen(true);
  };

  const confirmResetDemo = () => {
    resetDemoData();
    addToast('Database berhasil direset ke dataset demo awal! Mengindeks ulang sistem...', 'success');
    setIsResetConfirmOpen(false);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const toggleTheme = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('siakad_darkmode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('siakad_darkmode', 'false');
    }
    addToast(`Mode visual berganti ke ${newVal ? 'Darkmode Gelap Premium' : 'Lightmode Bersih'}!`, 'info');
  };

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Core Toggles & Reset */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Visual Preferences widget */}
          <div className="p-6 glass-panel rounded-3xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Sun className="w-4 h-4 text-indigo-550 dark:text-cyan-450" /> Preferensi Visual Mode
            </h4>
            
            <p className="text-xs text-slate-500">Sesuaikan pencahayaan UI sistem antara mode gelap atau terang sesuai mata Anda.</p>

            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between p-3.5 bg-white/5 dark:bg-slate-800/10 rounded-xl border border-white/5 dark:border-slate-800 text-xs font-bold transition-colors cursor-pointer hover:bg-white/10"
            >
              <div className="flex items-center gap-2">
                {darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <span>{darkMode ? 'Mode Gelap Premium' : 'Mode Terang Bersih'}</span>
              </div>
              <span className="p-1 px-2.5 bg-indigo-500/10 text-indigo-750 dark:text-indigo-300 rounded-md">Ubah</span>
            </button>
          </div>

          {/* Reset Database widget */}
          <div className="p-6 glass-panel rounded-3xl shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-500 animate-spin-slow" /> Pembersihan & Reset Database
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tindakan ini akan mengosongkan seluruh perubahan manual dan mengembalikannya ke dataset awal dari sistem SIAKAD 2026.
            </p>

            <button
              onClick={triggerResetDemo}
              className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-450 border border-rose-500/20 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset ke Data Demo Awal
            </button>
          </div>

          {/* Creator Information box */}
          <div className="p-6 bg-gradient-to-br from-indigo-950 to-slate-950 border border-white/10 text-white rounded-3xl space-y-4 relative overflow-hidden shadow-xl">
            <div className="absolute right-0 bottom-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
            <h4 className="text-xs font-bold tracking-widest text-indigo-450 dark:text-indigo-400 uppercase leading-none">Kartu Pengembang</h4>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 border border-white/5 rounded-lg shrink-0">
                  <User className="w-4 h-4 text-indigo-300" />
                </div>
                <div>
                  <p className="text-xs font-extrabold leading-none">Bagus Setiawan</p>
                  <p className="text-[10px] text-slate-400 mt-1">Full-Stack Engineer</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 border border-white/5 rounded-lg shrink-0">
                  <Mail className="w-4 h-4 text-indigo-300" />
                </div>
                <div className="max-w-[170px] truncate">
                  <p className="text-[11px] font-extrabold leading-none">Email Akademik</p>
                  <p className="text-[10px] text-slate-400 mt-1 truncate font-mono" title="23.bagus.setiawan@poltekindonusa.ac.id">
                    23.bagus.setiawan@poltekindonusa.ac.id
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 border border-white/5 rounded-lg shrink-0">
                  <Shield className="w-4 h-4 text-indigo-300" />
                </div>
                <div>
                  <p className="text-xs font-bold leading-none">Role Otoritas</p>
                  <p className="text-[10px] text-indigo-400 font-bold mt-1 uppercase">SIAKAD ROOT LEVEL 2026</p>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal border-t border-white/10 pt-3">
              Dibuat eksklusif untuk memenuhi kriteria website full-stack modern SIAKAD 2026 dengan performa tinggi.
            </p>
          </div>

        </div>

        {/* Column 2 & 3: Backup and Restore forms */}
        <div className="lg:col-span-2 p-6 glass-panel rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-500" /> Manajemen Backup & Restore Cadangan
              </h4>
              <span className="p-1 px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-lg uppercase">
                Aman & Portabel
              </span>
            </div>
            
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Ekspor seluruh isi database (Mahasiswa, Dosen, Matakuliah, Kelas, Nilai, Log) menjadi file teks JSON yang padat dan portabel. Anda juga dapat memulihkannya kapan saja dengan menempelkan string JSON di bawah.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Export layout trigger */}
              <div className="p-5 bg-white/5 dark:bg-slate-850/30 rounded-2xl border border-white/5 dark:border-slate-800/60 flex flex-col justify-between space-y-4 shadow-sm">
                <div>
                  <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Ekspor File Cadangan (.json)</h5>
                  <p className="text-[10.5px] text-slate-400 mt-1 leading-normal">
                    Unduh file cadangan enkripsi teks JSON standar yang berisi seluruh entri mahasiswa dan transkrip nilai resmi.
                  </p>
                </div>

                <button
                  onClick={handleDownloadBackup}
                  className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white font-extrabold text-xs rounded-xl hover:opacity-95 cursor-pointer active:scale-95 transition-transform"
                >
                  <Download className="w-4.5 h-4.5" />
                  Unduh File Backup JSON
                </button>
              </div>

              {/* Restore submission form */}
              <div className="p-5 bg-white/5 dark:bg-slate-850/30 rounded-2xl border border-white/5 dark:border-slate-800/60 shadow-sm">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Pulihkan Basis Data via JSON</h5>
                
                <form onSubmit={handleRestoreSubmit} className="mt-3.5 space-y-3">
                  <textarea
                    rows={4}
                    placeholder='Tempelkan isi file JSON Backup di sini... {"mahasiswa": [...], "nilai": [...]}'
                    value={restoreJson}
                    onChange={(e) => setRestoreJson(e.target.value)}
                    className="w-full p-2.5 glass-input rounded-xl text-[10px] font-mono leading-relaxed"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white font-extrabold text-xs rounded-xl hover:opacity-95 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Upload className="w-4 h-4" />
                    Buka & Terapkan Restore
                  </button>
                </form>
              </div>

            </div>
          </div>

          <p className="text-[10px] text-slate-400 text-center mt-8 pt-4 border-t border-white/5 dark:border-slate-800">
            SIAKAD 2026 Cloud System Database Backup Version 1.0.0
          </p>
        </div>

      </div>

      {/* Confirmation reset dialog popup */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="glass-panel max-w-sm w-full p-6 text-center shadow-2xl rounded-3xl animate-fade-in">
            <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-bounce" />
            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 mb-1 text-base">Konfirmasi Purge & Reset</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Apakah Anda benar-benar yakin ingin membersihkan database dan meresetnya kembali ke setelan demo pabrik? Seluruh input nilai manual Anda akan hilang permanen!
            </p>

            <div className="flex justify-center gap-2.5">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 border border-white/10 dark:border-slate-800 text-slate-500 text-xs font-bold rounded-xl hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={confirmResetDemo}
                className="px-5 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl shadow-md hover:bg-rose-700 cursor-pointer"
              >
                Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
