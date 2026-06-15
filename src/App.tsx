/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSiakad } from './context/SiakadContext';
import { Role } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { ToastContainer, ToastType } from './components/Toast';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { MasterDataView } from './components/MasterDataView';
import { InputNilaiView } from './components/InputNilaiView';
import { TabelNilaiView } from './components/TabelNilaiView';
import { MahasiswaView } from './components/MahasiswaView';
import { SheetsSyncWidget } from './components/SheetsSyncWidget';
import { SettingsView } from './components/SettingsView';
import {
  GraduationCap,
  LayoutDashboard,
  Database,
  Calculator,
  TableProperties,
  CloudLightning,
  Settings,
  LogOut,
  User,
  Menu,
  X,
  Lock,
  Sun,
  Moon
} from 'lucide-react';

export default function App() {
  const { currentUser, logoutUser, darkMode, setDarkMode } = useSiakad();
  
  // Custom Toast system state
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Tab routing
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Data Master' | 'Input Nilai' | 'Tabel Nilai' | 'Sheets Sync' | 'Pengaturan'>('Dashboard');
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('siakad_darkmode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('siakad_darkmode', 'false');
    }
    addToast(`Mode visual berganti ke ${newVal ? 'Darkmode Elegan' : 'Lightmode Aurora Bersih'}!`, 'info');
  };

  const handleLogout = () => {
    logoutUser();
    setIsLogoutConfirmOpen(false);
    addToast('Anda telah logout dengan selamat.', 'info');
  };

  // If not logged in, render authentication page
  if (!currentUser) {
    return (
      <div className={darkMode ? 'dark min-h-screen' : 'light min-h-screen'}>
        <AuthScreen addToast={addToast} />
        <ToastContainer toasts={toasts} onClose={removeToast} />
      </div>
    );
  }

  // Navigation Items according to Roles
  interface NavItem {
    id: typeof activeTab;
    label: string;
    icon: React.ReactNode;
    allowedRoles: Role[];
  }

  const navigationItems: NavItem[] = [
    {
      id: 'Dashboard',
      label: currentUser.role === Role.MAHASISWA ? 'Buku Transkrip' : 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN, Role.DOSEN, Role.MAHASISWA]
    },
    {
      id: 'Data Master',
      label: 'Data Master',
      icon: <Database className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN]
    },
    {
      id: 'Input Nilai',
      label: 'Input Nilai (Spreadsheet)',
      icon: <Calculator className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN, Role.DOSEN]
    },
    {
      id: 'Tabel Nilai',
      label: 'Tabel Rekap Nilai',
      icon: <TableProperties className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN, Role.DOSEN]
    },
    {
      id: 'Sheets Sync',
      label: 'Sheets Cloud Sync',
      icon: <CloudLightning className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN]
    },
    {
      id: 'Pengaturan',
      label: 'Pengaturan',
      icon: <Settings className="w-4 h-4" />,
      allowedRoles: [Role.ADMIN, Role.DOSEN, Role.MAHASISWA]
    }
  ];

  const allowedNav = navigationItems.filter(item => item.allowedRoles.includes(currentUser.role));

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return currentUser.role === Role.MAHASISWA ? <MahasiswaView /> : <DashboardView />;
      case 'Data Master':
        return currentUser.role === Role.ADMIN ? <MasterDataView addToast={addToast} /> : null;
      case 'Input Nilai':
        return currentUser.role !== Role.MAHASISWA ? <InputNilaiView addToast={addToast} /> : null;
      case 'Tabel Nilai':
        return currentUser.role !== Role.MAHASISWA ? <TabelNilaiView addToast={addToast} /> : null;
      case 'Sheets Sync':
        return currentUser.role === Role.ADMIN ? <SheetsSyncWidget addToast={addToast} /> : null;
      case 'Pengaturan':
        return <SettingsView addToast={addToast} />;
      default:
        return currentUser.role === Role.MAHASISWA ? <MahasiswaView /> : <DashboardView />;
    }
  };

  return (
    <div id="siakad-app-stage" className="min-h-screen font-sans glass-bg text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300 relative overflow-hidden">
      
      {/* Background Blurs decoration (Mesh Gradients) */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-500/15 dark:bg-blue-600/20 rounded-full blur-[100px] md:blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[100px] md:blur-[140px] pointer-events-none" />

      {/* Main Top Header Navbar (Hidden when printing transcript) */}
      <header id="main-app-header" className="sticky top-0 z-30 glass-header px-6 py-4 flex items-center justify-between shadow-lg print:hidden">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-400">SIAKAD 2026</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-0.5 italic">by Bagus Setiawan</p>
          </div>
        </div>

        {/* Desktop navbar links controls */}
        <div className="hidden lg:flex items-center gap-5">
          
          <div className="flex items-center gap-3 px-4 py-2 glass-panel rounded-xl shadow-inner">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white text-xs font-black uppercase shadow shadow-indigo-500/20">
              {currentUser.username[0]}
            </div>
            <div className="text-left">
              <h4 className="text-xs font-bold leading-none text-slate-900 dark:text-white">{currentUser.nama}</h4>
              <p className="text-[9.5px] font-bold text-indigo-600 dark:text-cyan-400 mt-1 uppercase tracking-wider">{currentUser.role} PANEL</p>
            </div>
          </div>

          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            className="p-2.5 glass-btn rounded-xl text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            title="Silih Berganti Tema"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Logout button */}
          <button
            onClick={() => setIsLogoutConfirmOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-xl border border-rose-500/20 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 glass-btn rounded-xl text-slate-500"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 glass-btn rounded-xl text-slate-500"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </header>

      {/* Main Structural Body Shell */}
      <div className="flex-1 flex flex-col lg:flex-row relative z-10">
        
        {/* Sidebar Left navigation (Hidden when printing transcript) */}
        <aside id="main-app-sidebar" className="hidden lg:block w-64 glass-sidebar p-6 space-y-4 print:hidden">
          <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 px-1">MAIN MENU</p>
          
          <nav className="space-y-1.5">
            {allowedNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/30 shadow-lg shadow-indigo-500/5'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-transparent hover:bg-white/5 dark:hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile menu modal dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="lg:hidden absolute top-18 inset-x-0 glass-panel border-b z-25 p-5 space-y-4 shadow-2xl print:hidden"
            >
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center text-xs font-bold uppercase">
                  {currentUser.username[0]}
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-none">{currentUser.nama}</h4>
                  <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wide">{currentUser.role} Otoritas</p>
                </div>
              </div>

              <div className="space-y-1">
                {allowedNav.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 p-3 text-xs font-bold rounded-xl transition-all border ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-500/35'
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 border-transparent'
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsLogoutConfirmOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-500/10 text-rose-500 text-xs font-bold rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                Masuk Keluar (Logout)
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main interactive page content container */}
        <main id="main-content-panel" className="flex-1 p-6 md:p-8 overflow-y-auto print:p-0 print:m-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

      {/* Confirmation Logout Modal Dialog */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm print:hidden">
          <div className="glass-panel border border-white/10 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl">
            <LogOut className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-pulse" />
            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 mb-1 text-base">Konfirmasi Logout</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              Apakah Anda benar-benar yakin ingin keluar dari SIAKAD 2026? Anda harus mengisi kredensial ulang untuk masuk kembali.
            </p>

            <div className="flex justify-center gap-2.5">
              <button
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="px-5 py-2 bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md hover:bg-rose-600 cursor-pointer border-none"
              >
                Logout Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts alerting widget */}
      <ToastContainer toasts={toasts} onClose={removeToast} />

    </div>
  );
}
