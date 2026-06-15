/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSiakad } from '../context/SiakadContext';
import { Role } from '../types';
import {
  Users,
  Award,
  BookOpen,
  FolderLock,
  Percent,
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileCheck2
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { mahasiswa, dosen, matakuliah, kelas, nilai, logs } = useSiakad();
  const [selectedLogFilter, setSelectedLogFilter] = useState<'All' | 'Manual' | 'Google Sheets'>('All');

  // Calculates stats
  const totalMhs = mahasiswa.length;
  const totalKelas = kelas.length;
  const totalMk = matakuliah.length;
  const totalDsn = dosen.length;

  const validNilai = nilai.filter((n) => typeof n.nilaiAkhir === 'number');
  const avgNilai =
    validNilai.length > 0
      ? Number((validNilai.reduce((sum, n) => sum + n.nilaiAkhir, 0) / validNilai.length).toFixed(1))
      : 0;

  const passCount = nilai.filter((n) => n.status === 'Lulus').length;
  const passRate =
    nilai.length > 0 ? Math.round((passCount / nilai.length) * 100) : 0;

  // Grade distributions: count of A, B, C, D, E
  const gradeCounts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  nilai.forEach((n) => {
    if (gradeCounts[n.nilaiHuruf] !== undefined) {
      gradeCounts[n.nilaiHuruf]++;
    }
  });

  const maxGradeCount = Math.max(...Object.values(gradeCounts), 1);

  // Calendar dates
  const deadlines = [
    { id: 1, title: 'Batas Input Nilai P1', date: '21 Juni 2026', type: 'Urgent' },
    { id: 2, title: 'Sinkronisasi Lembar Sheets', date: '25 Juni 2026', type: 'Normal' },
    { id: 3, title: 'Yudisium Kelulusan 2026', date: '2 Juli 2026', type: 'Info' },
  ];

  const currentDateStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Filter logs
  const filteredLogs = logs.filter(log => {
    if (selectedLogFilter === 'All') return true;
    if (selectedLogFilter === 'Manual') return !log.aksi.includes('Sheets') && !log.aksi.includes('Spreadsheet');
    return log.aksi.includes('Sheets') || log.aksi.includes('Spreadsheet');
  }).slice(0, 10);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="relative p-6 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white overflow-hidden shadow-xl shadow-indigo-500/10 dark:shadow-none">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial from-white/20 to-transparent translate-x-10 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Selamat Datang di SIAKAD 2026</h2>
            <p className="text-sm text-indigo-100 mt-1 max-w-xl">
              Platform Manajemen Nilai Real-time & Sinkronisasi Langsung ke Google Sheets. Dibuat dengan presisi oleh Bagus Setiawan.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 text-xs font-semibold">
            <Clock className="w-4 h-4 text-blue-100" />
            <span>{currentDateStr}</span>
          </div>
        </div>
      </div>

      {/* Main KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-5 rounded-2xl glass-panel shadow-sm relative overflow-hidden"
        >
          <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl w-fit">
            <Users className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{totalMhs}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium uppercase tracking-wider">Total Mahasiswa</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
        </motion.div>

        {/* Card 2 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-5 rounded-2xl glass-panel shadow-sm relative overflow-hidden"
        >
          <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
            <FolderLock className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{totalKelas}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium uppercase tracking-wider">Total Kelas</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        </motion.div>

        {/* Card 3 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-5 rounded-2xl glass-panel shadow-sm relative overflow-hidden"
        >
          <div className="p-3 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-xl w-fit">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{totalMk}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium uppercase tracking-wider">Mata Kuliah</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500" />
        </motion.div>

        {/* Card 4 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-5 rounded-2xl glass-panel shadow-sm relative overflow-hidden"
        >
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl w-fit">
            <Award className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{avgNilai}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium uppercase tracking-wider">Rata-rata Nilai</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        </motion.div>

        {/* Card 5 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-5 rounded-2xl glass-panel shadow-sm relative overflow-hidden col-span-2 lg:col-span-1"
        >
          <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl w-fit">
            <Percent className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <h4 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{passRate}%</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium uppercase tracking-wider">Persentase Lulus</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-orange-500" />
        </motion.div>

      </div>

      {/* Middle rows: Charts + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart distribution bar list */}
        <div className="lg:col-span-2 p-6 glass-panel rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Distribusi Nilai Mahasiswa</h3>
              <p className="text-xs text-slate-500">Persentase jumlah kelulusan per grade huruf total saat ini.</p>
            </div>
            <span className="p-1.5 px-3 bg-white/10 dark:bg-slate-800/50 border border-white/10 text-indigo-600 dark:text-cyan-400 text-xs font-bold rounded-lg flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              SIAKAD 2026
            </span>
          </div>

          <div className="space-y-4">
            {(Object.keys(gradeCounts) as Array<keyof typeof gradeCounts>).map((grade) => {
              const count = gradeCounts[grade];
              const percentage = Math.round((count / (nilai.length || 1)) * 100);
              const barWidth = `${Math.max((count / maxGradeCount) * 100, 3)}%`;
              
              // Custom grade colorings
              const colors = {
                A: 'from-emerald-500 to-teal-400 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
                B: 'from-blue-500 to-cyan-400 text-blue-600 dark:text-blue-400 bg-blue-500/10',
                C: 'from-yellow-500 to-amber-400 text-amber-600 dark:text-amber-400 bg-yellow-500/10',
                D: 'from-orange-500 to-amber-500 text-orange-600 dark:text-orange-400 bg-orange-500/10',
                E: 'from-rose-600 to-red-400 text-rose-600 dark:text-rose-400 bg-rose-500/10'
              };

              return (
                <div key={grade} className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${colors[grade]}`}>
                    {grade}
                  </span>
                  <div className="flex-1">
                    <div className="w-full bg-slate-100 dark:bg-slate-800/50 rounded-full h-2.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: barWidth }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full bg-gradient-to-r ${colors[grade].split(' ')[0]} ${colors[grade].split(' ')[1]}`}
                      />
                    </div>
                  </div>
                  <span className="w-16 text-right font-semibold text-xs text-slate-700 dark:text-slate-300">
                    {count} Mhs ({percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Calendar/Deadlines widget */}
        <div className="p-6 glass-panel rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Tenggat & Agenda</h3>
              <CalendarIcon className="w-5 h-5 text-slate-400" />
            </div>

            <div className="space-y-3">
              {deadlines.map((dl) => (
                <div
                  key={dl.id}
                  className="p-3.5 bg-white/5 dark:bg-slate-800/20 rounded-xl border border-white/5 dark:border-slate-800/40 flex items-start gap-3.5"
                >
                  <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                    dl.type === 'Urgent'
                      ? 'bg-rose-500 shadow-lg shadow-rose-500/50'
                      : dl.type === 'Normal'
                      ? 'bg-indigo-500'
                      : 'bg-emerald-500'
                  }`} />
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">{dl.title}</h5>
                    <p className="text-[10.5px] text-slate-400 mt-0.5">{dl.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3 bg-indigo-500/5 dark:bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              * Agenda tenggat diatur secara terpusat oleh pihak Biro Administrasi Akademik Sistem SIAKAD 2026.
            </p>
          </div>
        </div>

      </div>

      {/* Logs section */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Log Aktivitas Terbaru</h3>
            <p className="text-xs text-slate-500">Histori perubahan basis data mahasiswa, dosen, serta nilai kuliah.</p>
          </div>
          
          <div className="flex items-center gap-1.5 p-1 bg-white/5 border border-white/10 rounded-lg text-xs w-fit">
            <button
              onClick={() => setSelectedLogFilter('All')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-all cursor-pointer ${
                selectedLogFilter === 'All'
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-850 dark:text-slate-400'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setSelectedLogFilter('Manual')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-all cursor-pointer ${
                selectedLogFilter === 'Manual'
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-850 dark:text-slate-400'
              }`}
            >
              Manual
            </button>
            <button
              onClick={() => setSelectedLogFilter('Google Sheets')}
              className={`px-3 py-1.5 font-semibold rounded-md transition-all cursor-pointer ${
                selectedLogFilter === 'Google Sheets'
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-850 dark:text-slate-400'
              }`}
            >
              Sheets Cloud
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="glass-th text-[11px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider rounded-t-xl">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Aksi</th>
                <th className="py-3 px-4">Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="text-xs glass-tr transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      {log.user}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.role === Role.ADMIN
                          ? 'bg-rose-500/10 text-rose-500'
                          : log.role === Role.DOSEN
                          ? 'bg-indigo-500/10 text-indigo-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {log.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-800 dark:text-slate-200">
                      {log.aksi}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {log.rincian}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-medium text-xs">
                    Belum ada riwayat aktivitas yang tercatat.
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
