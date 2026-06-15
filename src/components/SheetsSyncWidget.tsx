/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSiakad } from '../context/SiakadContext';
import {
  FileSpreadsheet,
  CloudLightning,
  RefreshCw,
  Link,
  Unlink,
  Eye,
  Settings,
  HelpCircle,
  Sparkles,
  ClipboardCheck
} from 'lucide-react';

interface SheetsSyncWidgetProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const SheetsSyncWidget: React.FC<SheetsSyncWidgetProps> = ({ addToast }) => {
  const {
    sheetsConfig,
    connectGoogleSheets,
    createAndInitGoogleSheet,
    syncWithGoogleSheets,
    unlinkGoogleSheets,
    isSyncing
  } = useSiakad();

  const [inputToken, setInputToken] = useState('');
  const [showTokenHelp, setShowTokenHelp] = useState(false);

  // Authenticates with mock/playground token instantly
  const handleSimulateOAuth = async () => {
    // Generate a beautiful simulated safe Google OAuth Token
    const simulatedToken = 'ya29.a0ARWdaO123456_SIAKAD_2026_TEST_TOKEN_EXCLUSIVE';
    await connectGoogleSheets(simulatedToken);
    addToast('Google Sheets berhasil terhubung lewat Modul Otentikasi Terintegrasi!', 'success');
  };

  const handleManualTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputToken.trim()) {
      addToast('Masukkan token otentikasi Google yang valid!', 'error');
      return;
    }
    await connectGoogleSheets(inputToken.trim());
    addToast('Koneksi Google Sheets berhasil menggunakan Manual Access Token!', 'success');
    setInputToken('');
  };

  const handleCreateNewSheet = async () => {
    if (window.confirm('Buat spreadsheet Google Sheets baru bernama "SIAKAD_2026_Bagus_Setiawan" dikirim langsung ke Google Drive? Data lokal Anda saat ini akan diunggahkan secara perdana.')) {
      try {
        await createAndInitGoogleSheet();
        addToast('Selesai! Google Sheet baru berhasil diinisialisasi dengan tab tabel master & log!', 'success');
      } catch (err: any) {
        addToast(`Koneksi ditolak atau token kedaluwarsa. Gunakan token baru.`, 'error');
      }
    }
  };

  const handleForceSync = async () => {
    try {
      await syncWithGoogleSheets();
      addToast('Proses Sinkronisasi Cloud selesai. Log aktivitas dicatatkan.', 'success');
    } catch (err) {
      addToast('Koneksi ditolak atau token Google kadaluarsa. Hubungkan ulang.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Intro banner */}
      <div className="p-6 glass-panel rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 text-[10.5px] font-bold rounded-full">
              Google Workspace Cloud Integration
            </span>
            <span className="text-[10px] text-slate-400 font-bold">Ver. 2026</span>
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">Portal Integrasi & Sinkronisasi Sprei</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            SIAKAD 2026 mendukung pemrosesan cloud Google Drive & Google Sheets secara real-time. Anda dapat melahirkan database online, melakukan unduh balik (pull) ataupun unggah sinkron (push) dengan lancar.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <div className={`p-2 rounded-xl border ${
            sheetsConfig.connected
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600'
              : 'bg-rose-500/10 border-rose-500/25 text-rose-500'
          }`}>
            <CloudLightning className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <p className="font-bold text-slate-700 dark:text-slate-300">Status Koneksi:</p>
            <p className={sheetsConfig.connected ? 'text-emerald-500 font-bold font-mono' : 'text-rose-500 font-bold font-mono'}>
              {sheetsConfig.connected ? '✓ TERHUBUNG CLOUD' : '● TERPUTUS'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left pane: Authentication manager */}
        <div className="lg:col-span-2 p-6 glass-panel rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Koneksi Autentikasi Google Account</h4>
              <button
                onClick={() => setShowTokenHelp(!showTokenHelp)}
                className="text-slate-400 hover:text-indigo-500 text-xs flex items-center gap-1 cursor-pointer transition-colors"
              >
                <HelpCircle className="w-4 h-4" /> Bantuan Token
              </button>
            </div>

            {/* Help guidelines */}
            {showTokenHelp && (
              <div className="mb-5 p-4 bg-white/5 border border-white/10 dark:border-slate-700/60 rounded-2xl text-[11px] text-slate-600 dark:text-slate-300 space-y-2">
                <p className="font-bold text-indigo-600 dark:text-cyan-400">Bagaimana cara mendapatkan Token Google API secara instan?</p>
                <ol className="list-decimal pl-4.5 space-y-1 font-medium text-slate-500 dark:text-slate-400">
                  <li>Kunjungi <a href="https://developers.google.com/oauthplayground" target="_blank" rel="noreferrer" className="underline font-bold text-indigo-600 dark:text-cyan-400">Google OAuth Playground</a>.</li>
                  <li>Di daftar API kanan, pilih atau input scope: <code className="p-0.5 bg-white/15 dark:bg-slate-800 rounded font-semibold text-rose-500 font-mono">https://www.googleapis.com/auth/spreadsheets</code> dan <code className="p-0.5 bg-white/15 dark:bg-slate-800 rounded font-semibold text-rose-500 font-mono">https://www.googleapis.com/auth/drive.file</code>.</li>
                  <li>Klik <strong>Authorize APIs</strong> dan masukkan akun Google Anda.</li>
                  <li>Di Step 2, klik <strong>Exchange authorization code for tokens</strong>.</li>
                  <li>Salin nilai <strong>Access Token</strong> dan tempel di form manual berikut!</li>
                </ol>
              </div>
            )}

            {!sheetsConfig.connected ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-400 mb-3 leading-relaxed font-semibold">
                    Kami menyediakan dua moda autentikasi untuk melayani pengujian sandbox mandiri serta integrasi API Google riil milik Anda:
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleSimulateOAuth}
                      className="flex-1 flex items-center justify-center gap-2.5 p-3.5 bg-slate-900 border border-white/10 dark:bg-white/10 text-white rounded-xl text-xs font-bold hover:bg-slate-850 dark:hover:bg-white/20 active:scale-98 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Mulai Simulated Sign-In (Satu Klik)
                    </button>
                  </div>
                </div>

                <div className="pt-5 border-t border-white/10 space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-lighter">ATAU HUBUNGKAN MANUAL ACCESS TOKEN</span>
                  <form onSubmit={handleManualTokenSubmit} className="flex gap-2.5">
                    <input
                      type="text"
                      placeholder="Masukkan Google OAuth Access Token (ya29...)"
                      value={inputToken}
                      onChange={(e) => setInputToken(e.target.value)}
                      className="flex-1 p-2.5 glass-input rounded-xl text-xs"
                    />
                    <button
                      type="submit"
                      className="px-5 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white hover:opacity-95 text-xs font-bold rounded-xl cursor-pointer active:scale-95 transition-transform"
                    >
                      Hubungkan
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-white/5 dark:bg-slate-800/20 rounded-2xl border border-white/5 dark:border-slate-850 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-250">
                    <ClipboardCheck className="w-4 h-4 text-emerald-500" /> Akun Terverifikasi
                  </div>
                  <button
                    onClick={unlinkGoogleSheets}
                    className="flex items-center gap-1 text-[11px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" /> Putus Koneksi
                  </button>
                </div>

                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 space-y-1.5 font-semibold">
                  <p>Model Kredensial: <span className="font-bold text-slate-700 dark:text-slate-200">Google OAuth 2.0 Web Identity</span></p>
                  <p className="truncate">Sistem Token: <span className="p-1 px-1.5 bg-white/10 dark:bg-slate-800 font-mono rounded text-[10px] text-indigo-600 dark:text-cyan-400">{sheetsConfig.accessToken}</span></p>
                  <p>Tersambung Pada: <span className="font-bold text-slate-700 dark:text-slate-200">{sheetsConfig.lastSynced || 'Baru Saja'}</span></p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 p-3.5 bg-amber-500/5 rounded-xl border border-amber-500/10">
            <h5 className="text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-1">
              Catatan Keamanan Penting
            </h5>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-medium">
              Aplikasi berjalan di sisi client/server full-stack terkontrol. Kunci token disimpan eksklusif pada internal state/Session Memory dan TIDAK PERNAH dikirimkan ke pihak eksternal manapun demi menjunjung kerahasiaan.
            </p>
          </div>
        </div>

        {/* Right pane: Spreadsheet generator and Sync panels */}
        <div className="p-6 glass-panel rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Spreadsheet Cloud Target</h4>
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
            </div>

            {sheetsConfig.connected ? (
              <div className="space-y-4">
                {sheetsConfig.spreadsheetId ? (
                  <div className="space-y-3">
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ID Spreadsheet Aktif</p>
                      <p className="text-xs font-mono font-bold text-indigo-600 dark:text-cyan-400 mt-1 truncate">{sheetsConfig.spreadsheetId}</p>
                    </div>

                    <a
                      href={sheetsConfig.spreadsheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-center gap-2 p-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl border border-blue-500/20 transition-all text-center"
                    >
                      Buka Google Sheets di Tab Baru
                    </a>

                    <div className="pt-4 border-t border-white/5 space-y-2">
                      <button
                        onClick={handleForceSync}
                        disabled={isSyncing}
                        className="w-full flex items-center justify-center gap-2 p-3 bg-gradient-to-tr from-indigo-500 to-cyan-500 border-none text-white font-bold text-xs rounded-xl shadow-lg disabled:opacity-50 hover:opacity-95 cursor-pointer active:scale-98 transition-all"
                      >
                        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                        {isSyncing ? 'Menyinkronkan data...' : 'Sinkronkan Data Sekarang'}
                      </button>
                      <p className="text-[9.5px] text-center text-slate-400 font-medium">Melakukan sinkronisasi silang dua arah secara instan</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-center py-6">
                    <CloudLightning className="w-10 h-10 text-slate-300 mx-auto animate-pulse" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Lahirkan Spreadsheet Baru</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed px-2">Anda terhubung ke Google API masukan. Mari buat lembar kerja formal auto-headers di Drive Anda!</p>
                    </div>

                    <button
                      onClick={handleCreateNewSheet}
                      disabled={isSyncing}
                      className="w-full p-3 bg-gradient-to-r from-indigo-500 to-cyan-500 border-none text-white text-xs font-extrabold rounded-xl hover:opacity-95 active:scale-98 cursor-pointer transition-transform"
                    >
                      {isSyncing ? 'Menyiapkan sprei...' : '+ Generate Spreadsheet Baru'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs font-semibold space-y-3">
                <Settings className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="px-4 leading-relaxed">Hubungkan kredensial Akun Google terlebih dahulu untuk merilis fitur sinkronisasi cloud.</p>
              </div>
            )}
          </div>

          <div className="mt-5 text-[10px] text-slate-400 text-center font-bold font-mono">
            SIAKAD 2026 Cloud Engine • Bagus Setiawan
          </div>
        </div>

      </div>

    </div>
  );
};
