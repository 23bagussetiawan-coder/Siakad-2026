/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSiakad } from '../context/SiakadContext';
import { Printer, Award, BookOpen, GraduationCap, Clock, AlertCircle, Bell } from 'lucide-react';

export const MahasiswaView: React.FC = () => {
  const {
    currentUser,
    nilai,
    matakuliah,
    mahasiswa,
    notifications,
    clearNotifications
  } = useSiakad();

  const [activeTab, setActiveTab] = useState<'Grades' | 'Notifications'>('Grades');

  // Find current student profile details
  const profile = mahasiswa.find(m => m.nim === currentUser?.idRef);

  // Filter only grades belonging to THIS student
  const studentNilai = nilai.filter(n => n.nim === currentUser?.idRef);

  // Math IPK / GPA engine
  const getGradePoint = (letter: string): number => {
    switch (letter) {
      case 'A': return 4.0;
      case 'B': return 3.0;
      case 'C': return 2.0;
      case 'D': return 1.0;
      default: return 0.0;
    }
  };

  let totalSks = 0;
  let totalPoints = 0;

  studentNilai.forEach(n => {
    const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
    const sksVal = mk?.sks || 3;
    totalSks += sksVal;
    totalPoints += sksVal * getGradePoint(n.nilaiHuruf);
  });

  const ipk = totalSks > 0 ? Number((totalPoints / totalSks).toFixed(2)) : 0;

  // Let's group grades by semester (P1, P2, P3) for developments line graph
  const semesterGPAs = ['P1', 'P2', 'P3'].map(sem => {
    const semGrades = studentNilai.filter(n => n.semester === sem);
    let semSks = 0;
    let semPoints = 0;
    semGrades.forEach(n => {
      const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);
      const sksVal = mk?.sks || 3;
      semSks += sksVal;
      semPoints += sksVal * getGradePoint(n.nilaiHuruf);
    });
    return {
      semester: sem,
      gpa: semSks > 0 ? Number((semPoints / semSks).toFixed(2)) : 0.0
    };
  });

  const handlePrintKHS = () => {
    window.print();
  };

  const currentUnreadNotifs = notifications.length;

  return (
    <div className="space-y-6">

      {/* Main header profile info banner card */}
      <div className="relative p-6 rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white overflow-hidden shadow-xl">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial from-white/10 to-transparent translate-x-12 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4.5">
            <div className="p-4 bg-white/10 border border-white/10 rounded-2xl shrink-0">
              <GraduationCap className="w-9 h-9 text-indigo-300" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-full font-bold text-[10px] tracking-wide uppercase">
                Panel Mahasiswa SIAKAD
              </span>
              <h2 className="text-xl font-bold tracking-tight mt-1.5">{profile?.nama || currentUser?.nama}</h2>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                <span>NIM: <span className="font-bold text-slate-200">{profile?.nim || currentUser?.idRef}</span></span>
                <span> Kelas: <span className="font-bold text-indigo-300">{profile?.kelas || 'IF-2024-A'}</span></span>
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            
            {/* GPA indicator */}
            <div className="px-5 py-3 bg-white/5 border border-white/5 rounded-2xl text-center">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none mb-1">Index Prestasi (IPK)</p>
              <h3 className="text-2xl font-extrabold text-white leading-none">{ipk.toFixed(2)}</h3>
            </div>

            {/* Total credit counts */}
            <div className="px-5 py-3 bg-white/5 border border-white/5 rounded-2xl text-center">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none mb-1">SKS Terbit</p>
              <h3 className="text-2xl font-extrabold text-white leading-none">{totalSks}</h3>
            </div>

          </div>
        </div>
      </div>

      {/* Selector tab selection buttons */}
      <div className="flex items-center justify-between gap-4 p-4.5 glass-panel rounded-3xl shadow-sm print:hidden">
        <div className="flex gap-1.5 p-1 bg-white/5 border border-white/5 rounded-xl text-xs font-semibold w-fit">
          <button
            onClick={() => setActiveTab('Grades')}
            className={`px-4 py-2.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'Grades'
                ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Buku Nilai & KHS
          </button>
          
          <button
            onClick={() => setActiveTab('Notifications')}
            className={`px-4 py-2.5 rounded-lg transition-all relative flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'Notifications'
                ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            Notifikasi Nilai Baru
            {currentUnreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow-md animate-pulse">
                {currentUnreadNotifs}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'Grades' && (
          <button
            onClick={handlePrintKHS}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-transform shrink-0 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Cetak KHS (PDF)
          </button>
        )}
      </div>

      {/* Content panes */}
      {activeTab === 'Grades' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Table display list for grades */}
          <div className="lg:col-span-2 p-6 glass-panel rounded-3xl shadow-sm relative overflow-hidden">
            
            {/* Printable Kop Universitas Header */}
            <div className="hidden print:block text-center mb-8 border-b-2 border-double border-slate-900 pb-4">
              <h2 className="text-xl font-black uppercase tracking-wider">UNIVERSITAS INFORMASI AKADEMIK SAKAD 2026</h2>
              <p className="text-xs text-slate-500">Jl. Teknologi Canggih No. 2026, Surakarta | Email: info@siakad2026.ac.id | Telp: (0271) 20262026</p>
              <div className="mt-4 font-bold text-sm tracking-wide text-indigo-900">KARTU HASIL STUDI (KHS) SEMESTER AKADEMIK</div>
              
              <div className="grid grid-cols-2 text-left mt-6 max-w-md mx-auto text-xs gap-y-1.5 p-3.5 bg-slate-55 rounded-xl border border-slate-200/30">
                <div>Nama Lengkap: <strong>{profile?.nama || currentUser?.nama}</strong></div>
                <div>Universitas: <strong>UI SIAKAD 2026</strong></div>
                <div>NIM Mahasiswa: <strong>{profile?.nim || currentUser?.idRef}</strong></div>
                <div>Tahun Ajaran: <strong>2024/2025</strong></div>
                <div>Kelas Sesi: <strong>{profile?.kelas || 'IF-2024-A'}</strong></div>
                <div>Indeks Prestasi: <strong>{ipk.toFixed(2)}</strong></div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-5 print:hidden">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">Buku Nilai Pribadi</h3>
                <p className="text-xs text-slate-500">Seluruh transkrip semester Anda yang dipandu oleh dosen pengajar.</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-white/5 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="glass-th text-[10.5px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider rounded-t-xl">
                    <th className="py-3 px-4">No</th>
                    <th className="py-3 px-4">Kode MK</th>
                    <th className="py-3 px-4">Nama Matakuliah</th>
                    <th className="py-3 px-4">SKS</th>
                    <th className="py-3 px-4">Smt</th>
                    <th className="py-3 px-3">Tugas</th>
                    <th className="py-3 px-3">UTS</th>
                    <th className="py-3 px-3">UAS</th>
                    <th className="py-3 px-4">Nilai Akhir</th>
                    <th className="py-3 px-4 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 dark:divide-slate-800/40 text-xs">
                  {studentNilai.length > 0 ? (
                    studentNilai.map((n, idx) => {
                      const mk = matakuliah.find(m => m.kodeMk === n.kodeMk);

                      const getGradeColor = (letter: string) => {
                        switch (letter) {
                          case 'A': return 'text-emerald-500 font-black';
                          case 'B': return 'text-blue-500 font-black';
                          case 'C': return 'text-amber-500 font-bold';
                          case 'D': return 'text-orange-500';
                          default: return 'text-rose-500';
                        }
                      };

                      return (
                        <tr key={n.id} className="glass-tr transition-colors">
                          <td className="py-4 px-4 text-slate-400 font-semibold">{idx + 1}</td>
                          <td className="py-4 px-4 font-bold text-slate-600 dark:text-slate-300">{n.kodeMk}</td>
                          <td className="py-4 px-4 font-black text-slate-800 dark:text-slate-100">{mk?.namaMk || n.kodeMk}</td>
                          <td className="py-4 px-4 text-slate-500 font-bold">{mk?.sks || 3}</td>
                          <td className="py-4 px-4 text-slate-500 font-semibold">{n.semester}</td>
                          <td className="py-4 px-3 text-slate-400">{n.tugas}</td>
                          <td className="py-4 px-3 text-slate-400">{n.uts}</td>
                          <td className="py-4 px-3 text-slate-400">{n.uas}</td>
                          <td className="py-4 px-4 font-extrabold text-indigo-600 dark:text-cyan-400">{n.nilaiAkhir}</td>
                          <td className="py-4 px-4 text-right font-black">
                            <span className={getGradeColor(n.nilaiHuruf)}>
                              {n.nilaiHuruf}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                        Belum ada data nilai Anda yang disubmit dalam system ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Digital Signature section (Only visible when printing) */}
            <div className="hidden print:flex justify-between items-center mt-12 pt-8 border-t border-slate-300">
              <div className="text-left">
                <p className="text-xs text-slate-500 mb-1">Index Kelulusan:</p>
                <p className="text-sm font-bold">TOTAL SKS: {totalSks}</p>
                <p className="text-sm font-bold">MUTU IPK: {ipk.toFixed(2)}</p>
              </div>

              <div className="text-center relative">
                <p className="text-[11px] text-slate-500">Surakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p className="text-xs font-bold mt-1">Dekan Fakultas Informatika,</p>
                
                {/* Visual elegant signature stamp */}
                <div className="my-2 select-none pointer-events-none text-indigo-500 border border-indigo-400/40 rounded px-2.5 py-1 text-[9px] font-extrabold uppercase italic inline-block w-fit">
                  ✓ SIGNED DIGITAL - BAGUS SETIAWAN
                </div>
                
                <p className="text-xs font-bold underline">Bagus Setiawan, M.T.</p>
                <p className="text-[9px] text-slate-400 font-semibold">NIDN. 2026101009</p>
              </div>
            </div>

          </div>

          {/* Semester Progress vector Line chart widget tab */}
          <div className="p-6 glass-panel rounded-3xl shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">Grafik Index Semester</h3>
              <p className="text-xs text-slate-500 mb-6">Perkembangan nilai indeks prestasi Anda per tingkatan semester P1-P3.</p>

              {/* Vector SVG Line Chart */}
              <div className="h-52 w-full flex items-end justify-between relative px-2 pt-6">
                
                {/* Horizontal gridlines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] text-slate-300 dark:text-slate-700/60 select-none pb-8 pt-4">
                  <div className="border-b border-white/5 dark:border-slate-800/80 w-full flex justify-between"><span>4.0</span><div className="flex-1" /></div>
                  <div className="border-b border-white/5 dark:border-slate-800/80 w-full flex justify-between"><span>3.0</span><div className="flex-1" /></div>
                  <div className="border-b border-white/5 dark:border-slate-800/80 w-full flex justify-between"><span>2.0</span><div className="flex-1" /></div>
                  <div className="border-b border-white/5 dark:border-slate-800/80 w-full flex justify-between"><span>1.0</span><div className="flex-1" /></div>
                </div>

                {/* SVG path of the progress chart */}
                <svg className="absolute inset-x-0 bottom-8 h-32 w-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Glowing mask gradient */}
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#818cf8" stopOpacity="0"/>
                    </linearGradient>
                  </defs>

                  {/* Area fill */}
                  <path
                    d={`M 10 100 
                        L 10 ${100 - (semesterGPAs[0].gpa / 4) * 80} 
                        L 50 ${100 - (semesterGPAs[1].gpa / 4) * 80} 
                        L 90 ${100 - (semesterGPAs[2].gpa / 4) * 80} 
                        L 90 100 Z`}
                    fill="url(#chartGrad)"
                  />

                  {/* Line path */}
                  <path
                    d={`M 10 ${100 - (semesterGPAs[0].gpa / 4) * 80} 
                        L 50 ${100 - (semesterGPAs[1].gpa / 4) * 80} 
                        L 90 ${100 - (semesterGPAs[2].gpa / 4) * 80}`}
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Dots & semesters Labels */}
                {semesterGPAs.map((item, idx) => {
                  const xPos = idx === 0 ? 'left' : idx === 1 ? 'middle' : 'right';
                  const heightPercentage = `${(item.gpa / 4) * 100}%`;
                  return (
                    <div
                      key={item.semester}
                      className="flex flex-col items-center flex-1 relative z-10"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: idx * 0.15 }}
                        className="w-3.5 h-3.5 rounded-full bg-indigo-600 border-2 border-white dark:border-slate-900 shadow-md transform -translate-y-12"
                        title={`GPA: ${item.gpa}`}
                      />
                      <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 mt-2 absolute bottom-2">{item.semester}</span>
                      <span className="text-[9.5px] font-extrabold text-indigo-600 block absolute bottom-6">{item.gpa.toFixed(2)}</span>
                    </div>
                  );
                })}

              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-2.5 p-3.5 bg-indigo-500/5 rounded-xl border border-indigo-500/10">
                <Award className="w-5 h-5 text-indigo-500 shrink-0" />
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                  Grafik ditarik otomatis dari transkrip yang divalidasi. Selalu koordinasikan transkrip Anda bersama Dekan.
                </p>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Notifications tab panel */
        <div className="p-6 glass-panel rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">Pemberitahuan Akademik</h3>
              <p className="text-xs text-slate-500">Histori pemberitahuan nilai baru atau pemutakhiran transkrip KHS Anda.</p>
            </div>
            
            {notifications.length > 0 && (
              <button
                onClick={clearNotifications}
                className="text-xs font-bold text-rose-500 hover:text-rose-650 cursor-pointer"
              >
                Hapus Semua Notifikasi
              </button>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-4 bg-white/5 dark:bg-slate-800/20 rounded-2xl border border-white/5 dark:border-slate-800 flex items-start gap-3.5"
                >
                  <div className="p-2 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-xl shrink-0 mt-0.5 animate-pulse">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-850 dark:text-slate-200">{notif.message}</p>
                    <span className="text-[9.5px] text-slate-400 font-bold block mt-1 flex items-center gap-1 font-mono">
                      <Clock className="w-3" />
                      {notif.timestamp}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-400 font-semibold text-xs flex flex-col items-center justify-center gap-3">
                <AlertCircle className="w-10 h-10 text-slate-300" />
                Sprei notifikasi kosong. Belum ada aktivitas pemutakhiran teranyar.
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
