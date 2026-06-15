/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSiakad } from '../context/SiakadContext';
import { Mahasiswa, Dosen, MataKuliah, Kelas } from '../types';
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  School,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  AlertCircle
} from 'lucide-react';

interface MasterDataViewProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

type ActiveTab = 'Mahasiswa' | 'Dosen' | 'MataKuliah' | 'Kelas';

export const MasterDataView: React.FC<MasterDataViewProps> = ({ addToast }) => {
  const {
    mahasiswa, upsertMahasiswa, deleteMahasiswa,
    dosen, upsertDosen, deleteDosen,
    matakuliah, upsertMataKuliah, deleteMataKuliah,
    kelas, upsertKelas, deleteKelas
  } = useSiakad();

  const [activeTab, setActiveTab] = useState<ActiveTab>('Mahasiswa');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Modal delete check state
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Form Fields - Mahasiswa
  const [nim, setNim] = useState('');
  const [mhsNama, setMhsNama] = useState('');
  const [angkatan, setAngkatan] = useState('2024');
  const [mhsKelas, setMhsKelas] = useState('');
  const [noHp, setNoHp] = useState('');
  const [mhsEmail, setMhsEmail] = useState('');

  // Form Fields - Dosen
  const [nidn, setNidn] = useState('');
  const [dsnNama, setDsnNama] = useState('');
  const [bidang, setBidang] = useState('');
  const [dsnEmail, setDsnEmail] = useState('');

  // Form Fields - Mata Kuliah
  const [kodeMk, setKodeMk] = useState('');
  const [namaMk, setNamaMk] = useState('');
  const [sks, setSks] = useState(3);
  const [semester, setSemester] = useState<'P1' | 'P2' | 'P3'>('P1');
  const [dosenPengampu, setDosenPengampu] = useState('');

  // Form Fields - Kelas
  const [namaKelas, setNamaKelas] = useState('');
  const [tahunAjaran, setTahunAjaran] = useState('2024/2025');
  const [kapasitas, setKapasitas] = useState(40);

  const resetForm = () => {
    setEditingId(null);
    setNim('');
    setMhsNama('');
    setAngkatan('2024');
    setMhsKelas(kelas[0]?.namaKelas || '');
    setNoHp('');
    setMhsEmail('');

    setNidn('');
    setDsnNama('');
    setBidang('');
    setDsnEmail('');

    setKodeMk('');
    setNamaMk('');
    setSks(3);
    setSemester('P1');
    setDosenPengampu(dosen[0]?.nidn || '');

    setNamaKelas('');
    setTahunAjaran('2024/2025');
    setKapasitas(40);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    resetForm();
    if (activeTab === 'Mahasiswa') {
      const m = item as Mahasiswa;
      setEditingId(m.nim);
      setNim(m.nim);
      setMhsNama(m.nama);
      setAngkatan(m.angkatan);
      setMhsKelas(m.kelas);
      setNoHp(m.noHp);
      setMhsEmail(m.email);
    } else if (activeTab === 'Dosen') {
      const d = item as Dosen;
      setEditingId(d.nidn);
      setNidn(d.nidn);
      setDsnNama(d.nama);
      setBidang(d.bidang);
      setDsnEmail(d.email);
    } else if (activeTab === 'MataKuliah') {
      const mk = item as MataKuliah;
      setEditingId(mk.kodeMk);
      setKodeMk(mk.kodeMk);
      setNamaMk(mk.namaMk);
      setSks(mk.sks);
      setSemester(mk.semester);
      setDosenPengampu(mk.dosenPengampu);
    } else if (activeTab === 'Kelas') {
      const k = item as Kelas;
      setEditingId(k.namaKelas);
      setNamaKelas(k.namaKelas);
      setTahunAjaran(k.tahunAjaran);
      setKapasitas(k.kapasitas);
    }
    setIsModalOpen(true);
  };

  const triggerDelete = (id: string) => {
    setDeleteTargetId(id);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;
    if (activeTab === 'Mahasiswa') {
      deleteMahasiswa(deleteTargetId);
      addToast(`Mahasiswa NIM ${deleteTargetId} berhasil dihapus beserta semua nilai terkait.`, 'success');
    } else if (activeTab === 'Dosen') {
      deleteDosen(deleteTargetId);
      addToast(`Dosen NIDN ${deleteTargetId} berhasil dihapus.`, 'success');
    } else if (activeTab === 'MataKuliah') {
      deleteMataKuliah(deleteTargetId);
      addToast(`Mata kuliah ${deleteTargetId} berhasil dihapus.`, 'success');
    } else if (activeTab === 'Kelas') {
      deleteKelas(deleteTargetId);
      addToast(`Kelas ${deleteTargetId} berhasil dihapus.`, 'success');
    }
    setIsDeleteConfirmOpen(false);
    setDeleteTargetId(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'Mahasiswa') {
      if (!nim || !mhsNama || !mhsKelas || !mhsEmail || !noHp) {
        addToast('Lengkapi formulir mahasiswa!', 'error');
        return;
      }
      // Check duplicate NIM on insert
      if (!editingId && mahasiswa.some(m => m.nim === nim)) {
        addToast(`Gagal! NIM ${nim} sudah terdaftar.`, 'error');
        return;
      }
      upsertMahasiswa({
        nim,
        nama: mhsNama,
        angkatan,
        kelas: mhsKelas,
        noHp,
        email: mhsEmail
      });
      addToast(`Data Mahasiswa ${mhsNama} berhasil disimpan!`, 'success');

    } else if (activeTab === 'Dosen') {
      if (!nidn || !dsnNama || !bidang || !dsnEmail) {
        addToast('Lengkapi formulir dosen!', 'error');
        return;
      }
      if (!editingId && dosen.some(d => d.nidn === nidn)) {
        addToast(`Gagal! NIDN ${nidn} sudah terdaftar.`, 'error');
        return;
      }
      upsertDosen({
        nidn,
        nama: dsnNama,
        bidang,
        email: dsnEmail
      });
      addToast(`Data Dosen ${dsnNama} berhasil disimpan!`, 'success');

    } else if (activeTab === 'MataKuliah') {
      if (!kodeMk || !namaMk || !dosenPengampu) {
        addToast('Lengkapi formulir mata kuliah!', 'error');
        return;
      }
      if (!editingId && matakuliah.some(mk => mk.kodeMk === kodeMk)) {
        addToast(`Gagal! Kode MK ${kodeMk} sudah terdaftar.`, 'error');
        return;
      }
      upsertMataKuliah({
        kodeMk,
        namaMk,
        sks,
        semester,
        dosenPengampu
      });
      addToast(`Mata Kuliah ${namaMk} berhasil disimpan!`, 'success');

    } else if (activeTab === 'Kelas') {
      if (!namaKelas || !tahunAjaran || !kapasitas) {
        addToast('Lengkapi formulir kelas!', 'error');
        return;
      }
      if (!editingId && kelas.some(k => k.namaKelas === namaKelas)) {
        addToast(`Gagal! Kelas ${namaKelas} sudah terdaftar.`, 'error');
        return;
      }
      upsertKelas({
        namaKelas,
        tahunAjaran,
        kapasitas
      });
      addToast(`Kelas ${namaKelas} berhasil disimpan!`, 'success');
    }

    setIsModalOpen(false);
    resetForm();
  };

  // Searching logic
  const filteredData = () => {
    const q = searchQuery.toLowerCase();
    if (activeTab === 'Mahasiswa') {
      return mahasiswa.filter(m => m.nim.includes(q) || m.nama.toLowerCase().includes(q) || m.kelas.toLowerCase().includes(q));
    } else if (activeTab === 'Dosen') {
      return dosen.filter(d => d.nidn.includes(q) || d.nama.toLowerCase().includes(q) || d.bidang.toLowerCase().includes(q));
    } else if (activeTab === 'MataKuliah') {
      return matakuliah.filter(mk => mk.kodeMk.toLowerCase().includes(q) || mk.namaMk.toLowerCase().includes(q));
    } else {
      return kelas.filter(k => k.namaKelas.toLowerCase().includes(q) || k.tahunAjaran.includes(q));
    }
  };

  return (
    <div className="space-y-6">

      {/* Grid selector tab */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <button
          onClick={() => { setActiveTab('Mahasiswa'); setSearchQuery(''); }}
          className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl cursor-pointer border transition-all duration-200 ${
            activeTab === 'Mahasiswa'
              ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 shadow-lg'
              : 'glass-panel border-white/5 dark:border-slate-800 text-slate-500 hover:text-indigo-600'
          }`}
        >
          <GraduationCap className="w-5 h-5 shrink-0" />
          <span className="font-bold text-sm">Mahasiswa</span>
        </button>

        <button
          onClick={() => { setActiveTab('Dosen'); setSearchQuery(''); }}
          className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl cursor-pointer border transition-all duration-200 ${
            activeTab === 'Dosen'
              ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 shadow-lg'
              : 'glass-panel border-white/5 dark:border-slate-800 text-slate-500 hover:text-indigo-600'
          }`}
        >
          <Briefcase className="w-5 h-5 shrink-0" />
          <span className="font-bold text-sm">Dosen</span>
        </button>

        <button
          onClick={() => { setActiveTab('MataKuliah'); setSearchQuery(''); }}
          className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl cursor-pointer border transition-all duration-200 ${
            activeTab === 'MataKuliah'
              ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 shadow-lg'
              : 'glass-panel border-white/5 dark:border-slate-800 text-slate-500 hover:text-indigo-600'
          }`}
        >
          <BookOpen className="w-5 h-5 shrink-0" />
          <span className="font-bold text-sm">Mata Kuliah</span>
        </button>

        <button
          onClick={() => { setActiveTab('Kelas'); setSearchQuery(''); }}
          className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl cursor-pointer border transition-all duration-200 ${
            activeTab === 'Kelas'
              ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 shadow-lg'
              : 'glass-panel border-white/5 dark:border-slate-800 text-slate-500 hover:text-indigo-600'
          }`}
        >
          <School className="w-5 h-5 shrink-0 animate-pulse" />
          <span className="font-bold text-sm">Kelas</span>
        </button>
      </div>

      {/* Search and action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 glass-panel rounded-3xl shadow-sm">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="master-search-input"
            type="text"
            placeholder={`Cari data ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm"
          />
        </div>

        <button
          id="add-item-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all shrink-0 active:scale-98"
        >
          <Plus className="w-4 h-4" />
          Tambah {activeTab}
        </button>
      </div>

      {/* Main List Rendering */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {activeTab === 'Mahasiswa' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="glass-th text-[11px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider rounded-t-xl">
                  <th className="py-3 px-4">NIM</th>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Angkatan</th>
                  <th className="py-3 px-4">No HP</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
                {filteredData().map((m: any) => (
                  <tr key={m.nim} className="text-xs glass-tr transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">{m.nim}</td>
                    <td className="py-4 px-4 font-bold text-slate-850 dark:text-slate-200">{m.nama}</td>
                    <td className="py-4 px-4"><span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold rounded text-[10px]">{m.kelas}</span></td>
                    <td className="py-4 px-4 text-slate-500 font-semibold">{m.angkatan}</td>
                    <td className="py-4 px-4 text-slate-500 font-mono">{m.noHp}</td>
                    <td className="py-4 px-4 text-slate-500 truncate max-w-[120px]">{m.email}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEditModal(m)} className="p-1.5 px-2 bg-amber-500/10 md:hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 rounded transition-colors cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => triggerDelete(m.nim)} className="p-1.5 px-2 bg-rose-500/10 md:hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 rounded transition-colors cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'Dosen' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="glass-th text-[11px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider rounded-t-xl">
                  <th className="py-3 px-4">NIDN</th>
                  <th className="py-3 px-4">Nama Dosen</th>
                  <th className="py-3 px-4">Bidang Keahlian</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
                {filteredData().map((d: any) => (
                  <tr key={d.nidn} className="text-xs glass-tr transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">{d.nidn}</td>
                    <td className="py-4 px-4 font-bold text-slate-850 dark:text-slate-200">{d.nama}</td>
                    <td className="py-4 px-4 text-slate-500 font-semibold">{d.bidang}</td>
                    <td className="py-4 px-4 text-slate-500">{d.email}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEditModal(d)} className="p-1.5 px-2 bg-amber-500/10 md:hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 rounded transition-colors cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => triggerDelete(d.nidn)} className="p-1.5 px-2 bg-rose-500/10 md:hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 rounded transition-colors cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'MataKuliah' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="glass-th text-[11px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider rounded-t-xl">
                  <th className="py-3 px-4">Kode MK</th>
                  <th className="py-3 px-4">Nama Matakuliah</th>
                  <th className="py-3 px-4">SKS</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Dosen Pengampu</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
                {filteredData().map((mk: any) => {
                  const dsn = dosen.find(d => d.nidn === mk.dosenPengampu);
                  return (
                    <tr key={mk.kodeMk} className="text-xs glass-tr transition-colors">
                      <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">{mk.kodeMk}</td>
                      <td className="py-4 px-4 font-bold text-slate-850 dark:text-slate-200">{mk.namaMk}</td>
                      <td className="py-4 px-4 text-slate-500 font-bold">{mk.sks} SKS</td>
                      <td className="py-4 px-4"><span className="px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-300 font-bold rounded text-[10px]">{mk.semester}</span></td>
                      <td className="py-4 px-4 text-slate-500 font-semibold">{dsn?.nama || mk.dosenPengampu}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex gap-2">
                          <button onClick={() => openEditModal(mk)} className="p-1.5 px-2 bg-amber-500/10 md:hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 rounded transition-colors cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => triggerDelete(mk.kodeMk)} className="p-1.5 px-2 bg-rose-500/10 md:hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 rounded transition-colors cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'Kelas' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="glass-th text-[11px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider rounded-t-xl">
                  <th className="py-3 px-4">Nama Kelas</th>
                  <th className="py-3 px-4">Tahun Ajaran</th>
                  <th className="py-3 px-4">Kapasitas Maksimal</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 dark:divide-slate-800/40">
                {filteredData().map((k: any) => (
                  <tr key={k.namaKelas} className="text-xs glass-tr transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">{k.namaKelas}</td>
                    <td className="py-4 px-4 font-bold text-slate-850 dark:text-slate-200">{k.tahunAjaran}</td>
                    <td className="py-4 px-4 text-slate-500 font-bold">{k.kapasitas} Kursi</td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEditModal(k)} className="p-1.5 px-2 bg-amber-500/10 md:hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 rounded transition-colors cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => triggerDelete(k.namaKelas)} className="p-1.5 px-2 bg-rose-500/10 md:hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 rounded transition-colors cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Elegant CRUD Modal Panel */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-5">
              {editingId ? 'Edit Data' : 'Tambah Data'} {activeTab}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {activeTab === 'Mahasiswa' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">NIM *</label>
                      <input
                        type="text"
                        placeholder="240106"
                        disabled={!!editingId}
                        value={nim}
                        onChange={(e) => setNim(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Nama Mahasiswa *</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={mhsNama}
                        onChange={(e) => setMhsNama(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Kelas *</label>
                      <select
                        value={mhsKelas}
                        onChange={(e) => setMhsKelas(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      >
                        {kelas.map(k => (
                          <option key={k.namaKelas} value={k.namaKelas}>{k.namaKelas}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Angkatan *</label>
                      <input
                        type="text"
                        placeholder="2024"
                        value={angkatan}
                        onChange={(e) => setAngkatan(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">No HP *</label>
                    <input
                      type="text"
                      placeholder="0812xxxxxxxx"
                      value={noHp}
                      onChange={(e) => setNoHp(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="john.doe@student.id"
                      value={mhsEmail}
                      onChange={(e) => setMhsEmail(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                </>
              )}

              {activeTab === 'Dosen' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">NIDN *</label>
                    <input
                      type="text"
                      placeholder="44444"
                      disabled={!!editingId}
                      value={nidn}
                      onChange={(e) => setNidn(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Nama Lengkap & Gelar *</label>
                    <input
                      type="text"
                      placeholder="Dr. Amanda, M.Sc."
                      value={dsnNama}
                      onChange={(e) => setDsnNama(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Bidang Keahlian *</label>
                    <input
                      type="text"
                      placeholder="Cyber Security"
                      value={bidang}
                      onChange={(e) => setBidang(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="amanda@siakad2026.id"
                      value={dsnEmail}
                      onChange={(e) => setDsnEmail(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                </>
              )}

              {activeTab === 'MataKuliah' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Kode MK *</label>
                      <input
                        type="text"
                        placeholder="MK05"
                        disabled={!!editingId}
                        value={kodeMk}
                        onChange={(e) => setKodeMk(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Nama Mata Kuliah *</label>
                      <input
                        type="text"
                        placeholder="Pemrograman Mobile"
                        value={namaMk}
                        onChange={(e) => setNamaMk(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">SKS *</label>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={sks}
                        onChange={(e) => setSks(parseInt(e.target.value))}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Semester *</label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                      >
                        <option value="P1">P1 (Semester 1)</option>
                        <option value="P2">P2 (Semester 2)</option>
                        <option value="P3">P3 (Semester 3)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Dosen Pengampu *</label>
                    <select
                      value={dosenPengampu}
                      onChange={(e) => setDosenPengampu(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    >
                      {dosen.map(d => (
                        <option key={d.nidn} value={d.nidn}>{d.nama}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'Kelas' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Nama Kelas *</label>
                    <input
                      type="text"
                      placeholder="IF-2024-C"
                      disabled={!!editingId}
                      value={namaKelas}
                      onChange={(e) => setNamaKelas(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Tahun Ajaran *</label>
                    <input
                      type="text"
                      placeholder="2024/2025"
                      value={tahunAjaran}
                      onChange={(e) => setTahunAjaran(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Kapasitas Maksimal *</label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={kapasitas}
                      onChange={(e) => setKapasitas(parseInt(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold text-xs rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:opacity-95 text-white font-bold text-xs rounded-lg shadow-md shrink-0 transition-transform active:scale-95 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Delete Dialog */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center shadow-xl">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Konfirmasi Hapus Data</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Apakah Anda benar-benar yakin ingin menghapus data {activeTab} <strong>{deleteTargetId}</strong>? Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
            </p>

            <div className="flex justify-center gap-2">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4.5 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg shadow-md hover:bg-rose-700"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
