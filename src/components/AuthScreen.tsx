/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSiakad } from '../context/SiakadContext';
import { Role } from '../types';
import { LogIn, Key, User as UserIcon, GraduationCap, ArrowLeft, Send } from 'lucide-react';

interface AuthScreenProps {
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ addToast }) => {
  const { 
    login, 
    signInWithGoogle, 
    registerUserProfile, 
    isAuthLoading, 
    pendingGoogleUser, 
    setPendingGoogleUser 
  } = useSiakad();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.ADMIN);
  const [isLoading, setIsLoading] = useState(false);

  // Profile onboarding state
  const [chosenRole, setChosenRole] = useState<Role>(Role.MAHASISWA);
  const [regName, setRegName] = useState('');
  const [regIdRef, setRegIdRef] = useState('');

  // Handle standard credential credential matching (offline/demo)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      addToast('Username dan password wajib diisi!', 'error');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      let success = false;
      let nameRef = '';
      let idRef = '';

      if (role === Role.ADMIN && username === 'bagus_admin' && password === 'admin2026') {
        success = true;
        nameRef = 'Bagus Setiawan';
        idRef = 'ADMIN';
      } else if (role === Role.DOSEN && username === 'dosen1' && password === 'dosen2026') {
        success = true;
        nameRef = 'Dr. Budi Santoso, M.T.';
        idRef = '11111';
      } else if (role === Role.MAHASISWA && username === 'mahasiswa1' && password === 'mhs2026') {
        success = true;
        nameRef = 'Andi Saputra';
        idRef = '240101';
      }

      setIsLoading(false);

      if (success) {
        login(username, role, idRef, nameRef);
        addToast(`Selamat datang kembali, ${nameRef}!`, 'success');
      } else {
        addToast('Kredensial salah atau tidak cocok dengan Role yang dipilih!', 'error');
      }
    }, 800);
  };

  const autoFill = (selectedRole: Role) => {
    setRole(selectedRole);
    if (selectedRole === Role.ADMIN) {
      setUsername('bagus_admin');
      setPassword('admin2026');
    } else if (selectedRole === Role.DOSEN) {
      setUsername('dosen1');
      setPassword('dosen2026');
    } else {
      setUsername('mahasiswa1');
      setPassword('mhs2026');
    }
  };

  // Google Authentication Trigger
  const handleGoogleSignIn = async () => {
    try {
      const u = await signInWithGoogle();
      addToast(`Autentikasi Google berhasil: ${u.email}`, 'success');
    } catch (err: any) {
      addToast(`Gagal login via Google: ${err.message || err}`, 'error');
    }
  };

  // Google Profile setup compilation
  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regIdRef.trim()) {
      addToast('Nama lengkap dan Nomor Identitas wajib diisi!', 'error');
      return;
    }

    setIsLoading(true);
    const ok = await registerUserProfile(chosenRole, regIdRef.trim(), regName.trim());
    setIsLoading(false);

    if (ok) {
      addToast(`Profil Cloud berhasil terdaftar sebagai ${chosenRole}!`, 'success');
    } else {
      addToast('Gagal memetakan profil ke Firestore. Silakan coba lagi.', 'error');
    }
  };

  // Renders the Google Onboarding screen when logged in with Google but unregistered
  if (pendingGoogleUser) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center glass-bg p-4 font-sans relative overflow-hidden text-slate-800 dark:text-slate-100">
        
        {/* Background Mesh Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-indigo-500/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-blue-500/15 rounded-full blur-[100px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative z-10"
        >
          {/* Back button */}
          <button
            onClick={() => setPendingGoogleUser(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali
          </button>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl mb-3">
              <GraduationCap className="w-7 h-7 animate-pulse" />
            </div>
            <h2 className="text-xl font-black">Lengkapi Profil Cloud</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Email Google <span className="font-bold text-indigo-600 dark:text-indigo-400">{pendingGoogleUser.email}</span> terdeteksi masuk. Silakan tentukan peran SIAKAD Anda:
            </p>
          </div>

          <form onSubmit={handleCompleteRegistration} className="space-y-4">
            
            {/* Preferred Role selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Pilih Peran Akademik</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
                {(Object.values(Role) as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setChosenRole(r);
                      if (r === Role.ADMIN) setRegIdRef('ADMIN_DEMO');
                      else if (r === Role.DOSEN) setRegIdRef('55555');
                      else setRegIdRef('240106');
                      
                      if (!regName) setRegName(pendingGoogleUser.displayName || '');
                    }}
                    className={`py-2 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      chosenRole === r
                        ? 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Nama Lengkap */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                placeholder="Nama pemegang akun..."
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-4 py-3 glass-input rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/30 text-slate-800 dark:text-white"
                required
              />
            </div>

            {/* Nomor Identitas */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                {chosenRole === Role.MAHASISWA ? 'Nomor Induk Mahasiswa (NIM)' : chosenRole === Role.DOSEN ? 'Nomor Induk Dosen (NIDN)' : 'ID Admin'}
              </label>
              <input
                type="text"
                placeholder={chosenRole === Role.MAHASISWA ? 'Contoh: 240106' : chosenRole === Role.DOSEN ? 'Contoh: 55555' : 'ADMIN_USER'}
                value={regIdRef}
                onChange={(e) => setRegIdRef(e.target.value)}
                className="w-full px-4 py-3 glass-input rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/30 text-slate-800 dark:text-white font-mono"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1.5 italic leading-normal">
                {chosenRole === Role.MAHASISWA ? 'Gunakan NIM demo (cth: 240101) untuk menyalin atau NIM baru untuk tes transkrip anyar.' : 'ID ini akan disimpan ke database cloud.'}
              </p>
            </div>

            {/* Action submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl shadow-lg font-bold hover:shadow-indigo-500/20 active:scale-98 transition-all disabled:opacity-50 mt-2 cursor-pointer"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Selesaikan Registrasi Cloud
                </>
              )}
            </button>

          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center glass-bg p-4 font-sans transition-colors duration-300 relative overflow-hidden">
      
      {/* Decorative Blur Spheres (Mesh Gradients) */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-500/15 dark:bg-blue-600/20 rounded-full blur-[100px] md:blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[100px] md:blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative z-10"
      >
        {/* Header / Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3.5 bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white rounded-2xl shadow-lg mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            SIAKAD 2026
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sistem Informasi Akademik Premium
          </p>
          <span className="inline-block mt-3 px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold text-xs rounded-full">
            by Bagus Setiawan
          </span>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-white/5 border border-white/10 rounded-xl mb-6">
          {(Object.values(Role) as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                setUsername('');
                setPassword('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                role === r
                  ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 shadow-sm border border-indigo-500/30'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                id="username-input"
                type="text"
                placeholder={`Username (${role})`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 glass-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all duration-200 text-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                <Key className="w-4 h-4" />
              </span>
              <input
                id="password-input"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 glass-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all duration-200 text-slate-800 dark:text-white"
              />
            </div>
          </div>

          <button
            id="login-btn"
            type="submit"
            disabled={isLoading || isAuthLoading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-bold hover:opacity-95 active:scale-98 transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Masuk Sistem Lokal
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
          </div>
          <span className="relative px-3 bg-slate-50 dark:bg-slate-900 text-[10px] uppercase font-extrabold tracking-widest text-slate-400 dark:text-slate-500">Atau Akses Cloud</span>
        </div>

        {/* Google Sign-In trigger button */}
        <button
          id="google-signin-btn"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading || isAuthLoading}
          className="w-full flex items-center justify-center gap-3 py-3 bg-white hover:bg-slate-50 dark:bg-slate-800/40 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 font-bold active:scale-98 transition-all duration-200 disabled:opacity-50 cursor-pointer"
        >
          <svg className="w-5 h-5 mr-1" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5.04c1.67 0 3.19.57 4.38 1.69l3.27-3.27C17.68 1.54 15.02 1 12 1 7.21 1 3.16 3.73 1.25 7.68l3.87 3C6.06 7.68 8.81 5.04 12 5.04z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43a5.5 5.5 0 01-2.39 3.61l3.71 2.88c2.17-2 3.74-4.94 3.74-8.64z"
            />
            <path
              fill="#FBBC05"
              d="M5.12 14.32a7.12 7.12 0 010-4.64l-3.87-3A11.94 11.94 0 001.25 12c0 1.83.4 3.55 1.13 5.12l3.87-3.13z"
            />
            <path
              fill="#34A853"
              d="M12 18.96c-3.19 0-5.94-2.64-6.88-5.64l-3.87 3.13C3.16 20.27 7.21 23 12 23c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.12.75-2.55 1.25-4.22 1.25z"
            />
          </svg>
          Google Cloud Sign-In
        </button>

      </motion.div>
    </div>
  );
};
