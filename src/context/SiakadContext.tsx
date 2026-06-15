/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Mahasiswa, Dosen, MataKuliah, Kelas, Nilai, LogAktivitas, GoogleSheetsConfig, Role } from '../types';
import {
  INITIAL_MAHASISWA,
  INITIAL_DOSEN,
  INITIAL_MATAKULIAH,
  INITIAL_KELAS,
  INITIAL_NILAI,
  INITIAL_LOGS,
  computeGrade
} from '../initialData';
import { GoogleSheetsService } from '../lib/sheetsService';

// Firebase imports
import { 
  db, 
  auth, 
  OperationType, 
  handleFirestoreError 
} from '../lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  collection, 
  query, 
  where,
  getDocs
} from 'firebase/firestore';

interface SiakadContextType {
  currentUser: User | null;
  login: (username: string, role: Role, idRef: string, nama: string) => boolean;
  logoutUser: () => void;
  signInWithGoogle: () => Promise<any>;
  registerUserProfile: (role: Role, idRef: string, nama: string) => Promise<boolean>;
  isAuthLoading: boolean;
  pendingGoogleUser: any | null;
  setPendingGoogleUser: (user: any | null) => void;
  
  mahasiswa: Mahasiswa[];
  dosen: Dosen[];
  matakuliah: MataKuliah[];
  kelas: Kelas[];
  nilai: Nilai[];
  logs: LogAktivitas[];
  
  addLog: (aksi: string, rincian: string) => void;
  resetDemoData: () => void;
  backupData: () => void;
  restoreData: (jsonData: string) => boolean;
  
  // CRUD actions for Entities
  upsertMahasiswa: (mhs: Mahasiswa) => boolean;
  deleteMahasiswa: (nim: string) => void;
  
  upsertDosen: (dsn: Dosen) => boolean;
  deleteDosen: (nidn: string) => void;
  
  upsertMataKuliah: (mk: MataKuliah) => boolean;
  deleteMataKuliah: (kodeMk: string) => void;
  
  upsertKelas: (kls: Kelas) => boolean;
  deleteKelas: (namaKelas: string) => void;
  
  upsertNilai: (n: Nilai) => void;
  bulkUpsertNilai: (items: Nilai[]) => void;
  deleteNilai: (id: string) => void;

  // Google Sheets integration state
  sheetsConfig: GoogleSheetsConfig;
  connectGoogleSheets: (accessToken: string) => Promise<void>;
  createAndInitGoogleSheet: () => Promise<void>;
  syncWithGoogleSheets: () => Promise<void>;
  unlinkGoogleSheets: () => void;
  isSyncing: boolean;

  // Global settings
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;

  // Real-time notifications for mahasiswa
  notifications: { id: string; message: string; read: boolean; timestamp: string }[];
  addNotification: (message: string) => void;
  clearNotifications: () => void;
}

const SiakadContext = createContext<SiakadContextType | undefined>(undefined);

export const SiakadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);
  const [dosen, setDosen] = useState<Dosen[]>([]);
  const [matakuliah, setMataKuliah] = useState<MataKuliah[]>([]);
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [nilai, setNilai] = useState<Nilai[]>([]);
  const [logs, setLogs] = useState<LogAktivitas[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [darkMode, setDarkModeState] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string; message: string; read: boolean; timestamp: string }[]>([]);

  // Firebase auth process state
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<any | null>(null);

  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig>({
    spreadsheetId: '',
    spreadsheetUrl: '',
    connected: false
  });

  // Load basic configurations from local storage initially
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('siakad_darkmode');
    if (savedDarkMode === 'true') {
      setDarkModeState(true);
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      setDarkModeState(false);
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }

    const savedSheets = localStorage.getItem('siakad_sheets');
    if (savedSheets) setSheetsConfig(JSON.parse(savedSheets));

    const savedNotifs = localStorage.getItem('siakad_notifs');
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
  }, []);

  // Firebase auth state monitoring listener
  useEffect(() => {
    setIsAuthLoading(true);
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            const u: User = {
              username: firebaseUser.email || data.email,
              nama: data.nama,
              role: data.role as Role,
              idRef: data.idRef
            };
            setCurrentUser(u);
            setPendingGoogleUser(null);
          } else {
            const email = firebaseUser.email || '';
            // Predefined Super Administrator email match
            if (email === '23.bagus.setiawan@poltekindonusa.ac.id') {
              const u: User = {
                username: email,
                nama: firebaseUser.displayName || 'Bagus Setiawan',
                role: Role.ADMIN,
                idRef: 'ADMIN'
              };
              await setDoc(userDocRef, {
                uid: firebaseUser.uid,
                email: email,
                nama: u.nama,
                role: 'Admin',
                idRef: 'ADMIN'
              });
              setCurrentUser(u);
              setPendingGoogleUser(null);
            } else {
              // Trigger registration pane in AuthScreen
              setPendingGoogleUser(firebaseUser);
              setCurrentUser(null);
            }
          }
        } catch (err) {
          console.error("Failed loading Auth user profiling: ", err);
          setCurrentUser(null);
        }
      } else {
        // Fallback or local login fallback check
        const savedUserLocal = localStorage.getItem('siakad_user');
        if (savedUserLocal) {
          setCurrentUser(JSON.parse(savedUserLocal));
        } else {
          setCurrentUser(null);
        }
        setPendingGoogleUser(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Sign-In with Auth popup
  const signInWithGoogle = async () => {
    setIsAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      console.error('Google authorization error: ', error);
      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Google Profile Custom Registration matching roles
  const registerUserProfile = async (role: Role, idRef: string, nama: string): Promise<boolean> => {
    if (!pendingGoogleUser) return false;
    try {
      const userDocRef = doc(db, 'users', pendingGoogleUser.uid);
      const userPayload = {
        uid: pendingGoogleUser.uid,
        email: pendingGoogleUser.email,
        nama: nama,
        role: role,
        idRef: idRef
      };
      await setDoc(userDocRef, userPayload);
      
      // Inject profile node inside respectively collections
      if (role === Role.MAHASISWA) {
        const mdoc = doc(db, 'mahasiswa', idRef);
        const mSnap = await getDoc(mdoc);
        if (!mSnap.exists()) {
          await setDoc(mdoc, {
            nim: idRef,
            nama: nama,
            angkatan: '2024',
            kelas: 'IF-2024-A',
            noHp: '081234567890',
            email: pendingGoogleUser.email
          });
        }
      } else if (role === Role.DOSEN) {
        const ddoc = doc(db, 'dosen', idRef);
        const dSnap = await getDoc(ddoc);
        if (!dSnap.exists()) {
          await setDoc(ddoc, {
            nidn: idRef,
            nama: nama,
            bidang: 'Akademis Umum',
            email: pendingGoogleUser.email
          });
        }
      }

      // Record logger details on cloud
      const newLogPayload: LogAktivitas = {
        id: 'L_' + Date.now(),
        timestamp: new Date().toISOString(),
        user: pendingGoogleUser.email || 'Unregistered',
        role: role,
        aksi: 'Registrasi Cloud',
        rincian: `Pengguna Google mendaftarkan profil cloud sebagai ${role} (${nama} - ${idRef}).`
      };
      await setDoc(doc(db, 'logs', newLogPayload.id), newLogPayload);

      setCurrentUser({
        username: pendingGoogleUser.email,
        nama: nama,
        role: role,
        idRef: idRef
      });
      setPendingGoogleUser(null);
      return true;
    } catch (err) {
      console.error('Registration profile write failed:', err);
      return false;
    }
  };

  // Real-time listener binding with Firestore collections depend on current user privileges
  useEffect(() => {
    if (!currentUser) {
      // Clear all master data if guest (keeps clean lists)
      setMahasiswa([]);
      setDosen([]);
      setMataKuliah([]);
      setKelas([]);
      setNilai([]);
      setLogs([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    // 1. MAHASISWA LISTENER
    try {
      const unsubMhs = onSnapshot(collection(db, 'mahasiswa'), (snap) => {
        const items: Mahasiswa[] = [];
        snap.forEach(d => items.push(d.data() as Mahasiswa));
        setMahasiswa(items);
      }, (err) => {
        if (currentUser.role === Role.MAHASISWA) {
          // If we are student, we lack bulk read permissions, let's read only our own student file as fallback
          onSnapshot(doc(db, 'mahasiswa', currentUser.idRef), (mDoc) => {
            if (mDoc.exists()) {
              setMahasiswa([mDoc.data() as Mahasiswa]);
            }
          });
        }
      });
      unsubs.push(unsubMhs);
    } catch (err) {
      console.error('Failed to bind Mahasiswa listener: ', err);
    }

    // 2. DOSEN LISTENER
    try {
      const unsubDsn = onSnapshot(collection(db, 'dosen'), (snap) => {
        const items: Dosen[] = [];
        snap.forEach(d => items.push(d.data() as Dosen));
        setDosen(items);
      }, (err) => {
        console.warn('Lacking permissions to listen Dosen catalog.');
      });
      unsubs.push(unsubDsn);
    } catch (err) {
      console.error(err);
    }

    // 3. MATAKULIAH LISTENER
    try {
      const unsubMk = onSnapshot(collection(db, 'matakuliah'), (snap) => {
        const items: MataKuliah[] = [];
        snap.forEach(d => items.push(d.data() as MataKuliah));
        setMataKuliah(items);
      }, (err) => {
        console.warn('Lacking permissions to listen MataKuliah catalog.');
      });
      unsubs.push(unsubMk);
    } catch (err) {
      console.error(err);
    }

    // 4. KELAS LISTENER
    try {
      const unsubKls = onSnapshot(collection(db, 'kelas'), (snap) => {
        const items: Kelas[] = [];
        snap.forEach(d => items.push(d.data() as Kelas));
        setKelas(items);
      }, (err) => {
        console.warn('Lacking permissions to listen Kelas schema.');
      });
      unsubs.push(unsubKls);
    } catch (err) {
      console.error(err);
    }

    // 5. NILAI (GRADING RECORDS) LISTENER - Secure filters inside rule match
    try {
      const targetQuery = currentUser.role === Role.MAHASISWA
        ? query(collection(db, 'nilai'), where('nim', '==', currentUser.idRef))
        : collection(db, 'nilai');
        
      const unsubNilai = onSnapshot(targetQuery, (snap) => {
        const items: Nilai[] = [];
        snap.forEach(d => items.push(d.data() as Nilai));
        setNilai(items);
      }, (err) => {
        console.warn('Unable to stream values list for scores query:', err);
      });
      unsubs.push(unsubNilai);
    } catch (err) {
      console.error(err);
    }

    // 6. LOGGER LISTENER
    try {
      const logsQuery = (currentUser.role === Role.MAHASISWA || currentUser.role === Role.DOSEN)
        ? query(collection(db, 'logs'), where('user', '==', currentUser.username))
        : collection(db, 'logs');

      const unsubLogs = onSnapshot(logsQuery, (snap) => {
        const items: LogAktivitas[] = [];
        snap.forEach(d => items.push(d.data() as LogAktivitas));
        // Sort descending
        setLogs(items.sort((a,b) => b.timestamp.localeCompare(a.timestamp)));
      }, (err) => {
        console.warn('Unable to listen activity audit log catalog.');
      });
      unsubs.push(unsubLogs);
    } catch (err) {
      console.error(err);
    }

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [currentUser]);

  // Seeding check: Auto-seeding initial database arrays when cloud returns empty tables
  useEffect(() => {
    const checkAndSeed = async () => {
      if (!currentUser || currentUser.role !== Role.ADMIN) return;
      try {
        const testSnap = await getDocs(collection(db, 'mahasiswa'));
        if (testSnap.empty) {
          console.log("Firestore empty! Seeding initial SIAKAD core lists...");
          await resetDemoData();
        }
      } catch (err) {
        console.warn("Seeding checks skipped on this user node context:", err);
      }
    };
    checkAndSeed();
  }, [currentUser]);

  const addLog = (aksi: string, rincian: string) => {
    const newLog: LogAktivitas = {
      id: 'L_' + Date.now(),
      timestamp: new Date().toISOString(),
      user: currentUser?.username || 'System',
      role: currentUser?.role || Role.ADMIN,
      aksi,
      rincian
    };

    setDoc(doc(db, 'logs', newLog.id), newLog)
      .catch((error) => {
        console.error("Firestore logging failed:", error);
      });

    // Auto sync back to Google Sheets if connected
    if (sheetsConfig.connected && sheetsConfig.accessToken) {
      setTimeout(() => {
        GoogleSheetsService.pushAllData(sheetsConfig.accessToken!, sheetsConfig.spreadsheetId, {
          mahasiswa, dosen, matakuliah, kelas, nilai, logs: [newLog, ...logs]
        }).catch(err => console.error('Failed auto-sync log:', err));
      }, 500);
    }
  };

  const addNotification = (message: string) => {
    const newNotif = {
      id: 'N_' + Date.now(),
      message,
      read: false,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    const updated = [newNotif, ...notifications];
    setNotifications(updated);
    localStorage.setItem('siakad_notifs', JSON.stringify(updated));
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem('siakad_notifs');
  };

  const setDarkMode = (dark: boolean) => {
    setDarkModeState(dark);
    localStorage.setItem('siakad_darkmode', String(dark));
    if (dark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  };

  const login = (username: string, role: Role, idRef: string, nama: string): boolean => {
    const user: User = { username, role, idRef, nama };
    setCurrentUser(user);
    localStorage.setItem('siakad_user', JSON.stringify(user));
    
    // Write login activity log
    addLog('User Login', `User dengan nama ${nama} (${role}) berhasil login ke sistem lokal.`);
    return true;
  };

  const logoutUser = () => {
    if (currentUser) {
      const activeName = currentUser.nama;
      signOut(auth).then(() => {
        localStorage.removeItem('siakad_user');
        setCurrentUser(null);
        setPendingGoogleUser(null);
        console.log(`Cloud logout complete for ${activeName}.`);
      }).catch(err => {
        console.error('Logout Firebase Auth failed:', err);
        localStorage.removeItem('siakad_user');
        setCurrentUser(null);
        setPendingGoogleUser(null);
      });
    }
  };

  const resetDemoData = async () => {
    setIsSyncing(true);
    try {
      const batchList: any[] = [];
      
      // Seed mahasiswa
      for (const item of INITIAL_MAHASISWA) {
        batchList.push(setDoc(doc(db, 'mahasiswa', item.nim), item));
      }
      // Dosen
      for (const item of INITIAL_DOSEN) {
        batchList.push(setDoc(doc(db, 'dosen', item.nidn), item));
      }
      // Mata kuliah
      for (const item of INITIAL_MATAKULIAH) {
        batchList.push(setDoc(doc(db, 'matakuliah', item.kodeMk), item));
      }
      // Kelas
      for (const item of INITIAL_KELAS) {
        batchList.push(setDoc(doc(db, 'kelas', item.namaKelas), item));
      }
      // Nilai
      for (const item of INITIAL_NILAI) {
        batchList.push(setDoc(doc(db, 'nilai', item.id), item));
      }
      // Logs
      const freshLog: LogAktivitas = {
        id: 'L_RESET_' + Date.now(),
        timestamp: new Date().toISOString(),
        user: currentUser?.username || 'System',
        role: currentUser?.role || Role.ADMIN,
        aksi: 'Reset Data Cloud',
        rincian: 'Data cloud SIAKAD diresinkronisasi penuh kembali ke standar demo 2026.'
      };
      batchList.push(setDoc(doc(db, 'logs', freshLog.id), freshLog));
      for (const item of INITIAL_LOGS) {
        batchList.push(setDoc(doc(db, 'logs', item.id), item));
      }

      await Promise.all(batchList);
      
      if (sheetsConfig.connected && sheetsConfig.accessToken && sheetsConfig.spreadsheetId) {
        GoogleSheetsService.pushAllData(sheetsConfig.accessToken, sheetsConfig.spreadsheetId, {
          mahasiswa: INITIAL_MAHASISWA,
          dosen: INITIAL_DOSEN,
          matakuliah: INITIAL_MATAKULIAH,
          kelas: INITIAL_KELAS,
          nilai: INITIAL_NILAI,
          logs: [freshLog, ...INITIAL_LOGS]
        }).then(() => {
          const updateSheets = { ...sheetsConfig, lastSynced: new Date().toLocaleString() };
          setSheetsConfig(updateSheets);
          localStorage.setItem('siakad_sheets', JSON.stringify(updateSheets));
        }).catch(err => console.error('Reset sheet write failed:', err));
      }
    } catch (err) {
      console.error("Critical Cloud Database Reset failure:", err);
      handleFirestoreError(err, OperationType.WRITE, 'mahasiswa');
    } finally {
      setIsSyncing(false);
    }
  };

  const backupData = () => {
    const backupObj = { mahasiswa, dosen, matakuliah, kelas, nilai, logs };
    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SIAKAD_2026_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addLog('Ekspor Backup', 'Mengekspor seluruh payload database berupa format .json ke penyimpanan lokal.');
  };

  const restoreData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.mahasiswa && parsed.dosen && parsed.matakuliah && parsed.kelas && parsed.nilai && parsed.logs) {
        const batchList: any[] = [];
        parsed.mahasiswa.forEach((mhs: any) => batchList.push(setDoc(doc(db, 'mahasiswa', mhs.nim), mhs)));
        parsed.dosen.forEach((dsn: any) => batchList.push(setDoc(doc(db, 'dosen', dsn.nidn), dsn)));
        parsed.matakuliah.forEach((mk: any) => batchList.push(setDoc(doc(db, 'matakuliah', mk.kodeMk), mk)));
        parsed.kelas.forEach((kls: any) => batchList.push(setDoc(doc(db, 'kelas', kls.namaKelas), kls)));
        parsed.nilai.forEach((n: any) => batchList.push(setDoc(doc(db, 'nilai', n.id), n)));
        parsed.logs.forEach((l: any) => batchList.push(setDoc(doc(db, 'logs', l.id), l)));
        
        Promise.all(batchList).then(() => {
          addLog('Impor Restore', 'Mengembalikan seluruh data database SIAKAD dari backup file JSON ke cloud.');
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // CRUD Mahasiswa in Firestore Database
  const upsertMahasiswa = (mhs: Mahasiswa): boolean => {
    setDoc(doc(db, 'mahasiswa', mhs.nim), mhs)
      .then(() => {
        addLog(
          'Tambah/Update Mahasiswa',
          `Mahasiswa dengan NIM ${mhs.nim} (${mhs.nama}) disetor ke database cloud.`
        );
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.WRITE, 'mahasiswa/' + mhs.nim);
      });
    return true;
  };

  const deleteMahasiswa = (nim: string) => {
    const target = mahasiswa.find(m => m.nim === nim);
    deleteDoc(doc(db, 'mahasiswa', nim))
      .then(() => {
        addLog('Hapus Mahasiswa', `Menghapus data mahasiswa NIM ${nim} (${target?.nama || ''}) dari cloud.`);
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.DELETE, 'mahasiswa/' + nim);
      });
  };

  // CRUD Dosen in Firestore Database
  const upsertDosen = (dsn: Dosen): boolean => {
    setDoc(doc(db, 'dosen', dsn.nidn), dsn)
      .then(() => {
        addLog(
          'Tambah/Update Dosen',
          `Dosen dengan NIDN ${dsn.nidn} (${dsn.nama}) disetor ke database cloud.`
        );
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.WRITE, 'dosen/' + dsn.nidn);
      });
    return true;
  };

  const deleteDosen = (nidn: string) => {
    const target = dosen.find(d => d.nidn === nidn);
    deleteDoc(doc(db, 'dosen', nidn))
      .then(() => {
        addLog('Hapus Dosen', `Menghapus data dosen NIDN ${nidn} (${target?.nama || ''}) dari cloud.`);
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.DELETE, 'dosen/' + nidn);
      });
  };

  // CRUD Mata Kuliah in Firestore Database
  const upsertMataKuliah = (mk: MataKuliah): boolean => {
    setDoc(doc(db, 'matakuliah', mk.kodeMk), mk)
      .then(() => {
        addLog(
          'Tambah/Update Mata Kuliah',
          `Mata kuliah ${mk.kodeMk} - ${mk.namaMk} disetor ke database cloud.`
        );
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.WRITE, 'matakuliah/' + mk.kodeMk);
      });
    return true;
  };

  const deleteMataKuliah = (kodeMk: string) => {
    const target = matakuliah.find(m => m.kodeMk === kodeMk);
    deleteDoc(doc(db, 'matakuliah', kodeMk))
      .then(() => {
        addLog('Hapus Mata Kuliah', `Menghapus mata kuliah ${kodeMk} (${target?.namaMk || ''}) dari cloud.`);
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.DELETE, 'matakuliah/' + kodeMk);
      });
  };

  // CRUD Kelas in Firestore Database
  const upsertKelas = (kls: Kelas): boolean => {
    setDoc(doc(db, 'kelas', kls.namaKelas), kls)
      .then(() => {
        addLog(
          'Tambah/Update Kelas',
          `Kelas ${kls.namaKelas} disetor ke database cloud.`
        );
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.WRITE, 'kelas/' + kls.namaKelas);
      });
    return true;
  };

  const deleteKelas = (namaKelas: string) => {
    deleteDoc(doc(db, 'kelas', namaKelas))
      .then(() => {
        addLog('Hapus Kelas', `Menghapus data kelas: ${namaKelas} dari cloud.`);
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.DELETE, 'kelas/' + namaKelas);
      });
  };

  // CRUD Nilai in Firestore Database
  const upsertNilai = (n: Nilai) => {
    setDoc(doc(db, 'nilai', n.id), n)
      .then(() => {
        addLog(
          'Input/Edit Nilai',
          `Disetor nilai ${n.nilaiHuruf} (${n.nilaiAkhir}) untuk NIM ${n.nim} pada MK ${n.kodeMk} ke cloud.`
        );
        
        // Notify student about score updates
        const targetStudent = mahasiswa.find(m => m.nim === n.nim);
        const targetMk = matakuliah.find(m => m.kodeMk === n.kodeMk);
        if (targetStudent) {
          addNotification(`Nilai ${targetMk?.namaMk || n.kodeMk} Anda baru saja diupdate: Nilai Akhir ${n.nilaiAkhir} (${n.nilaiHuruf})`);
        }
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.WRITE, 'nilai/' + n.id);
      });
  };

  const bulkUpsertNilai = (items: Nilai[]) => {
    items.forEach(node => {
      upsertNilai(node);
    });
  };

  const deleteNilai = (id: string) => {
    const target = nilai.find(n => n.id === id);
    deleteDoc(doc(db, 'nilai', id))
      .then(() => {
        addLog('Hapus Nilai', `Menghapus entry nilai id ${id} (NIM: ${target?.nim || ''}) dari cloud.`);
      })
      .catch(err => {
        handleFirestoreError(err, OperationType.DELETE, 'nilai/' + id);
      });
  };

  // Google Sheets Integration connection
  const connectGoogleSheets = async (accessToken: string) => {
    try {
      setIsSyncing(true);
      const conf: GoogleSheetsConfig = {
        spreadsheetId: sheetsConfig.spreadsheetId || '',
        spreadsheetUrl: sheetsConfig.spreadsheetUrl || '',
        connected: true,
        accessToken,
        lastSynced: new Date().toLocaleString()
      };
      setSheetsConfig(conf);
      localStorage.setItem('siakad_sheets', JSON.stringify(conf));
      addLog('Hubungkan Google Sheets', 'User menyambungkan kredensial API Google Sheets.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const createAndInitGoogleSheet = async () => {
    if (!sheetsConfig.connected || !sheetsConfig.accessToken) return;
    try {
      setIsSyncing(true);
      const title = `SIAKAD_2026_Bagus_Setiawan`;
      const { id, url } = await GoogleSheetsService.createSpreadsheet(sheetsConfig.accessToken, title);
      
      await GoogleSheetsService.initializeSheets(sheetsConfig.accessToken, id);
      await GoogleSheetsService.pushAllData(sheetsConfig.accessToken, id, {
        mahasiswa, dosen, matakuliah, kelas, nilai, logs
      });

      const updated = {
        ...sheetsConfig,
        spreadsheetId: id,
        spreadsheetUrl: url,
        lastSynced: new Date().toLocaleString()
      };
      setSheetsConfig(updated);
      localStorage.setItem('siakad_sheets', JSON.stringify(updated));
      addLog('Buat Spreadsheet Baru', `Spreadsheet online bernama '${title}' sukses digenerate.`);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncWithGoogleSheets = async () => {
    if (!sheetsConfig.connected || !sheetsConfig.accessToken || !sheetsConfig.spreadsheetId) return;
    try {
      setIsSyncing(true);
      const pulled = await GoogleSheetsService.pullAllData(sheetsConfig.accessToken, sheetsConfig.spreadsheetId);
      if (pulled && pulled.mahasiswa.length > 0) {
        // Feed into Firestore
        const promises: any[] = [];
        pulled.mahasiswa.forEach((m: any) => promises.push(setDoc(doc(db, 'mahasiswa', m.nim), m)));
        pulled.dosen.forEach((d: any) => promises.push(setDoc(doc(db, 'dosen', d.nidn), d)));
        pulled.matakuliah.forEach((mk: any) => promises.push(setDoc(doc(db, 'matakuliah', mk.kodeMk), mk)));
        pulled.kelas.forEach((c: any) => promises.push(setDoc(doc(db, 'kelas', c.namaKelas), c)));
        pulled.nilai.forEach((n: any) => promises.push(setDoc(doc(db, 'nilai', n.id), n)));
        pulled.logs.forEach((l: any) => promises.push(setDoc(doc(db, 'logs', l.id), l)));
        
        await Promise.all(promises);
        
        setMahasiswa(pulled.mahasiswa);
        setDosen(pulled.dosen);
        setMataKuliah(pulled.matakuliah);
        setKelas(pulled.kelas);
        setNilai(pulled.nilai);
        setLogs(pulled.logs);
        
        addLog('Sinkronisasi Unduh', 'Mengunduh dan menyeleraskan database dari Google Sheets Cloud.');
      } else {
        await GoogleSheetsService.pushAllData(sheetsConfig.accessToken, sheetsConfig.spreadsheetId, {
          mahasiswa, dosen, matakuliah, kelas, nilai, logs
        });
        addLog('Sinkronisasi Unggah', 'Mengunggah data lokal saat ini karena template Google Sheets kosong.');
      }

      const updated = {
        ...sheetsConfig,
        lastSynced: new Date().toLocaleString()
      };
      setSheetsConfig(updated);
      localStorage.setItem('siakad_sheets', JSON.stringify(updated));
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const unlinkGoogleSheets = () => {
    const cleared = {
      spreadsheetId: '',
      spreadsheetUrl: '',
      connected: false
    };
    setSheetsConfig(cleared);
    localStorage.removeItem('siakad_sheets');
    addLog('Putus Google Sheets', 'Koneksi lembar kerja Google Sheets diputuskan.');
  };

  return (
    <SiakadContext.Provider value={{
      currentUser, login, logoutUser,
      signInWithGoogle, registerUserProfile, isAuthLoading, pendingGoogleUser, setPendingGoogleUser,
      mahasiswa, dosen, matakuliah, kelas, nilai, logs,
      addLog, resetDemoData, backupData, restoreData,
      upsertMahasiswa, deleteMahasiswa,
      upsertDosen, deleteDosen,
      upsertMataKuliah, deleteMataKuliah,
      upsertKelas, deleteKelas,
      upsertNilai, bulkUpsertNilai, deleteNilai,
      sheetsConfig, connectGoogleSheets, createAndInitGoogleSheet, syncWithGoogleSheets, unlinkGoogleSheets, isSyncing,
      darkMode, setDarkMode,
      notifications, addNotification, clearNotifications
    }}>
      {children}
    </SiakadContext.Provider>
  );
};

export const useSiakad = () => {
  const context = useContext(SiakadContext);
  if (!context) throw new Error('useSiakad must be used within a SiakadProvider');
  return context;
};
