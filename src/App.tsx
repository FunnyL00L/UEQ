import React, { useState, useEffect } from 'react';
import { User, MapPin, Play, FileText, Send, CheckCircle, ArrowRight, ArrowLeft, ShieldCheck, Moon, Sun, MessageCircle, Building } from 'lucide-react';

import ErrorBoundary from './ErrorBoundary';

// ============================================================================
// KONFIGURASI GOOGLE SHEETS & WHATSAPP
// ============================================================================
// Ganti URL di bawah ini dengan URL Web App dari Google Apps Script Anda.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzoOiVHrPm4hJ6-QDgiWNSQWmOgcrzRHodXM5v52NBoU7JKNoPfhl5BD1V1e_YxOgvp9w/exec';

// Ganti nomor WA di bawah ini dengan nomor tujuan (gunakan format 628...)
const WHATSAPP_NUMBER = '6282147019988';

// ============================================================================
// DATA KUESIONER UEQ (26 Butir)
// ============================================================================
const ueqItems = [
  { id: 'q1', question: 'Apa yang Anda rasakan saat menggunakan aplikasi VR Neuroanatomy ini?', left: 'Menyusahkan', right: 'Menyenangkan' },
  { id: 'q2', question: 'Bagaimana pemahaman Anda terhadap letak dan nama struktur anatomi yang ditampilkan?', left: 'Tidak dapat dipahami', right: 'Dapat dipahami' },
  { id: 'q3', question: 'Bagaimana kualitas visual model 3D otak dan saraf dalam lingkungan VR ini?', left: 'Monoton', right: 'Kreatif' },
  { id: 'q4', question: 'Seberapa mudah Anda menggunakan gerakan tangan untuk berinteraksi di dalam aplikasi?', left: 'Sulit dipelajari', right: 'Mudah dipelajari' },
  { id: 'q5', question: 'Apakah simulasi interaktif ini membantu Anda memvisualisasikan struktur neuroanatomi yang rumit?', left: 'Kurang bermanfaat', right: 'Bermanfaat' },
  { id: 'q6', question: 'Bagaimana pengalaman Anda saat membedah atau memegang struktur virtual secara langsung?', left: 'Membosankan', right: 'Mengasyikkan' },
  { id: 'q7', question: 'Apakah tampilan antarmuka (UI) virtual dalam aplikasi ini terlihat menarik?', left: 'Tidak menarik', right: 'Menarik' },
  { id: 'q8', question: 'Apakah respon objek (seperti rotasi/grab) saat disentuh tangan terasa konsisten?', left: 'Tak dapat diprediksi', right: 'Dapat diprediksi' },
  { id: 'q9', question: 'Bagaimana kecepatan sistem dalam mendeteksi dan merespons gerakan tangan Anda?', left: 'Lambat', right: 'Cepat' },
  { id: 'q10', question: 'Apakah cara belajar neuroanatomi dengan interaksi tangan ini terasa inovatif?', left: 'Konvensional', right: 'Berdaya cipta' },
  { id: 'q11', question: 'Apakah interaktivitas dalam aplikasi mendukung Anda mengenal detail setiap lobus/bagian saraf?', left: 'Menghalangi', right: 'Mendukung' },
  { id: 'q12', question: 'Secara keseluruhan, bagaimana kesan Anda terhadap media pembelajaran VR ini?', left: 'Buruk', right: 'Baik' },
  { id: 'q13', question: 'Apakah Anda merasa sistem interaksi berbasis tangan ini rumit untuk dioperasikan?', left: 'Rumit', right: 'Mudah' },
  { id: 'q14', question: 'Apakah Anda menikmati sensasi "menyentuh" objek anatomi di ruang virtual?', left: 'Tidak disukai', right: 'Menggembirakan' },
  { id: 'q15', question: 'Bagaimana kecanggihan fitur interaksi VR ini dibanding media belajar konvensional?', left: 'Lazim (Biasa)', right: 'Terdepan (Mutakhir)' },
  { id: 'q16', question: 'Apakah Anda merasa nyaman (tidak pusing/mual) saat melakukan navigasi virtual?', left: 'Tidak Nyaman', right: 'Nyaman' },
  { id: 'q17', question: 'Seberapa besar rasa kendali yang Anda rasakan saat memanipulasi struktur anatomi?', left: 'Tidak Aman', right: 'Aman (Terkendali)' },
  { id: 'q18', question: 'Apakah interaktivitas tangan ini memotivasi Anda untuk bereksplorasi lebih jauh?', left: 'Tidak memotivasi', right: 'Memotivasi' },
  { id: 'q19', question: 'Apakah fitur interaksi (seperti grabbing/scaling) sudah sesuai dengan harapan Anda?', left: 'Tidak memenuhi ekspektasi', right: 'Memenuhi Ekspektasi' },
  { id: 'q20', question: 'Apakah visualisasi interaktif ini membuat pemahaman neuroanatomi jadi lebih efisien?', left: 'Tidak efisien', right: 'Efisien' },
  { id: 'q21', question: 'Apakah detail struktur (seperti sulcus, gyrus, atau saraf spesifik) terlihat jelas?', left: 'Membingungkan', right: 'Jelas' },
  { id: 'q22', question: 'Apakah penggunaan tangan langsung membuat aplikasi ini terasa lebih praktis?', left: 'Tidak praktis', right: 'Praktis' },
  { id: 'q23', question: 'Bagaimana penataan elemen anatomi dan menu interaktif di dalam ruang VR?', left: 'Berantakan', right: 'Terorganisir' },
  { id: 'q24', question: 'Seberapa atraktif penggabungan antara edukasi medis dan teknologi VR ini?', left: 'Tidak Atraktif', right: 'Atraktif' },
  { id: 'q25', question: 'Apakah sistem "Hand Tracking" yang digunakan terasa ramah bagi pengguna baru?', left: 'Tidak ramah pengguna', right: 'Ramah pengguna' },
  { id: 'q26', question: 'Apakah menurut Anda VR Neuroanatomy ini adalah solusi masa depan pendidikan medis?', left: 'Konservatif', right: 'Inovatif' },
];

// Helper untuk mendapatkan deskripsi skala
const getScaleDescription = (value: number, left: string, right: string) => {
  switch (value) {
    case 1: return `Sangat ${left.toLowerCase()}`;
    case 2: return `${left}`;
    case 3: return `Agak ${left.toLowerCase()}`;
    case 4: return 'Netral';
    case 5: return `Agak ${right.toLowerCase()}`;
    case 6: return `${right}`;
    case 7: return `Sangat ${right.toLowerCase()}`;
    default: return '';
  }
};

export default function App() {
  // State untuk navigasi halaman: 'identity', 'choice', 'video', 'survey', 'success'
  const [step, setStep] = useState('identity');
  
  // State untuk initial loading
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // State untuk Dark Mode
  const [isDarkMode, setIsDarkMode] = useState(false);

  // State untuk data identitas
  const [identity, setIdentity] = useState({
    nama: '',
    asal: '',
    tanggal: new Date().toLocaleDateString('id-ID'),
    fakultas: ''
  });

  // State untuk jawaban survei (default nilai tengah = 4)
  const [surveyData, setSurveyData] = useState(
    ueqItems.map(item => ({ id: item.id, value: 4 }))
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // State untuk custom alert
  const [alertInfo, setAlertInfo] = useState<{show: boolean, type: 'success' | 'error', message: string}>({
    show: false,
    type: 'success',
    message: ''
  });

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlertInfo({ show: true, type, message });
    setTimeout(() => {
      setAlertInfo(prev => ({ ...prev, show: false }));
    }, 5000); // Hilang otomatis setelah 5 detik
  };
  
  // State untuk feedback WhatsApp
  const [feedback, setFeedback] = useState('');

  // Cek local storage saat pertama kali dimuat
  useEffect(() => {
    try {
      const savedIdentity = localStorage.getItem('survey_identity');
      if (savedIdentity) {
        setIdentity(JSON.parse(savedIdentity));
      }
      
      // Cek preferensi dark mode
      const savedTheme = localStorage.getItem('survey_theme');
      if (savedTheme === 'dark') {
        setIsDarkMode(true);
      } else if (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setIsDarkMode(true);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
    }

    // Matikan loading awal setelah 2 detik
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    try {
      setIsDarkMode(!isDarkMode);
      localStorage.setItem('survey_theme', !isDarkMode ? 'dark' : 'light');
    } catch (error) {
      console.error('Error toggling dark mode:', error);
    }
  };

  // Handle perubahan input identitas
  const handleIdentityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const { name, value } = e.target;
      setIdentity(prev => ({ ...prev, [name]: value }));
    } catch (error) {
      console.error('Error handling identity change:', error);
    }
  };

  // Simpan identitas ke local storage dan lanjut ke pilihan
  const submitIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!identity.nama || !identity.asal || !identity.fakultas) {
        showAlert('error', 'Mohon isi Nama, Asal, dan Fakultas terlebih dahulu.');
        return;
      }
      localStorage.setItem('survey_identity', JSON.stringify(identity));
      setStep('choice');
    } catch (error) {
      console.error('Error submitting identity:', error);
      showAlert('error', 'Terjadi kesalahan saat menyimpan data identitas.');
    }
  };

  // Handle perubahan slider survei
  const handleSliderChange = (id: string, value: number) => {
    try {
      setSurveyData(prev => 
        prev.map(item => item.id === id ? { ...item, value } : item)
      );
    } catch (error) {
      console.error('Error handling slider change:', error);
    }
  };

  // Submit seluruh data ke Google Sheets
  const submitAllData = async () => {
    setIsSubmitting(true);
    setUploadProgress(0);
    setSubmitError('');

    const payload = {
      ...identity,
      // Mengubah format array object menjadi array nilai (angka) agar sesuai dengan Apps Script
      survey: surveyData.map(item => item.value)
    };

    // Simulasi progress bar berjalan
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) return 95;
        // Naik secara acak antara 5 sampai 15 persen
        return prev + Math.floor(Math.random() * 10) + 5;
      });
    }, 200); // Update setiap 200ms

    try {
      if (GOOGLE_SCRIPT_URL.includes('placeholder_url')) {
        console.log('Data yang akan dikirim ke Google Sheets:', payload);
        setTimeout(() => {
          clearInterval(progressInterval);
          setUploadProgress(100);
          setTimeout(() => {
            setIsSubmitting(false);
            setStep('success');
            localStorage.removeItem('survey_identity');
          }, 500);
        }, 2000);
        return;
      }

      // 1. Buat promise untuk delay minimal 2 detik (sesuai permintaan)
      const minimumDelay = new Promise(resolve => setTimeout(resolve, 2000));

      // 2. Buat promise untuk fetch data ke Google Sheets
      const fetchRequest = fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload)
      }).then(res => res.json());

      // Tunggu KEDUANYA selesai (fetch selesai DAN minimal 2 detik berlalu)
      const [_, result] = await Promise.all([minimumDelay, fetchRequest]);

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.status === 'success') {
        // Beri jeda sedikit agar user bisa melihat progress bar mencapai 100%
        setTimeout(() => {
          showAlert('success', 'Berhasil! Data kuesioner Anda telah masuk ke Google Sheets.');
          setIsSubmitting(false);
          setStep('success');
          localStorage.removeItem('survey_identity');
        }, 500);
      } else {
        throw new Error(result.message || 'Gagal menyimpan data ke server.');
      }
      
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Error submitting data:', error);
      
      // Pesan error yang lebih jelas untuk membantu debugging
      let errorMessage = 'Gagal! Data belum masuk. Silakan coba lagi.';
      if (error instanceof Error) {
        if (error.message === 'Failed to fetch') {
          errorMessage = 'Koneksi terputus atau URL Google Script salah. Pastikan Anda sudah melakukan "Deploy" dengan akses "Anyone" (Siapa saja).';
        } else {
          errorMessage = `Error: ${error.message}`;
        }
      }
      
      showAlert('error', errorMessage);
      setSubmitError(errorMessage);
      setIsSubmitting(false);
    }
  };

  // Kirim feedback via WhatsApp
  const sendToWhatsApp = () => {
    try {
      if (!feedback.trim()) {
        showAlert('error', 'Silakan tulis masukan atau saran Anda terlebih dahulu.');
        return;
      }
      const text = `Halo, saya ${identity.nama}.\n\nBerikut adalah saran/masukan saya untuk aplikasi VR Neuroanatomy:\n\n"${feedback}"`;
      const encodedText = encodeURIComponent(text);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`, '_blank');
    } catch (error) {
      console.error('Error sending to WhatsApp:', error);
      showAlert('error', 'Gagal membuka WhatsApp. Silakan coba lagi.');
    }
  };

  // Request mencoba aplikasi via WhatsApp
  const requestToTryApp = () => {
    try {
      const message = `Halo, saya ${identity.nama} dari ${identity.fakultas}, ${identity.asal}.\n\nSaya tertarik dan ingin mencoba aplikasi VR Neuroanatomy.`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      showAlert('error', 'Gagal membuka WhatsApp.');
    }
  };

  // ============================================================================
  // RENDER HALAMAN
  // ============================================================================

  if (isInitialLoading) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-blue-50 dark:bg-gray-900 flex flex-col items-center justify-center transition-colors duration-300">
          <div className="w-16 h-16 border-4 border-blue-200 dark:border-gray-700 border-t-blue-600 dark:border-t-blue-500 rounded-full animate-spin mb-6"></div>
          <h2 className="text-xl md:text-2xl font-bold text-blue-900 dark:text-white mb-2 animate-pulse">Memuat Aplikasi...</h2>
          <p className="text-sm text-blue-600 dark:text-gray-400">Menyiapkan Pengujian Neuroanatomy VR</p>
        </div>
      </div>
    );
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-blue-50 dark:bg-gray-900 text-blue-900 dark:text-gray-100 font-sans selection:bg-blue-200 dark:selection:bg-blue-900 transition-colors duration-300 relative">
        
        {/* Custom Alert */}
        {alertInfo.show && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md animate-in slide-in-from-top-4 fade-in duration-300">
            <div className={`p-4 rounded-xl shadow-lg border flex items-start gap-3 ${
              alertInfo.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/30 dark:border-green-800 dark:text-green-200' 
                : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200'
            }`}>
              {alertInfo.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 text-sm font-medium">
                {alertInfo.message}
              </div>
              <button 
                onClick={() => setAlertInfo(prev => ({ ...prev, show: false }))}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-blue-100 dark:border-gray-700 sticky top-0 z-10 transition-colors duration-300">
          <div className="max-w-4xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 dark:bg-blue-500 rounded-xl flex items-center justify-center text-white font-bold shadow-sm text-sm md:text-base">
                UEQ
              </div>
              <div>
                <h1 className="font-bold text-base md:text-lg tracking-tight leading-tight dark:text-white">Pengujian Neuroanatomy</h1>
                <p className="text-[10px] md:text-xs text-blue-500 dark:text-blue-400 font-medium">Virtual Reality Experience</p>
              </div>
            </div>
            
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6 md:py-8">
          <ErrorBoundary fallback={
            <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-red-200 dark:border-red-800">
              <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">Terjadi Kesalahan</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Maaf, ada masalah saat memuat bagian ini.</p>
              <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Muat Ulang Halaman</button>
            </div>
          }>
          
          {/* STEP 1: IDENTITAS */}
          {step === 'identity' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 p-5 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl mx-auto transition-colors duration-300">
              <div className="mb-6 md:mb-8 text-center">
                <h2 className="text-xl md:text-2xl font-bold text-blue-900 dark:text-white mb-2">Selamat Datang</h2>
                <p className="text-sm md:text-base text-blue-600 dark:text-gray-400">Silakan lengkapi data diri Anda sebelum memulai.</p>
              </div>

              <form onSubmit={submitIdentity} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-blue-800 dark:text-gray-200 mb-1.5">Nama Lengkap</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-blue-400 dark:text-gray-500">
                      <User size={18} />
                    </div>
                    <input
                      type="text"
                      name="nama"
                      value={identity.nama}
                      onChange={handleIdentityChange}
                      placeholder="Masukkan nama Anda"
                      className="w-full pl-10 pr-4 py-3 bg-blue-50/50 dark:bg-gray-900 border border-blue-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:text-white transition-all outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-blue-800 dark:text-gray-200 mb-1.5">Asal (Alamat Singkat)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-blue-400 dark:text-gray-500">
                      <MapPin size={18} />
                    </div>
                    <input
                      type="text"
                      name="asal"
                      value={identity.asal}
                      onChange={handleIdentityChange}
                      placeholder="Contoh: Buleleng"
                      className="w-full pl-10 pr-4 py-3 bg-blue-50/50 dark:bg-gray-900 border border-blue-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:text-white transition-all outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-blue-800 dark:text-gray-200 mb-1.5">Fakultas / Instansi</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-blue-400 dark:text-gray-500">
                      <Building size={18} />
                    </div>
                    <input
                      type="text"
                      name="fakultas"
                      value={identity.fakultas}
                      onChange={handleIdentityChange}
                      placeholder="Contoh: Fakultas Teknik Kejuruan "
                      className="w-full pl-10 pr-4 py-3 bg-blue-50/50 dark:bg-gray-900 border border-blue-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:text-white transition-all outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Tanggal diposisikan di tengah */}
                <div className="pt-4 flex flex-col items-center text-center">
                  <label className="block text-xs font-semibold text-blue-400 dark:text-gray-500 mb-2 uppercase tracking-wider">Tanggal Pengisian</label>
                  <div className="px-6 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-300 text-sm font-medium inline-block shadow-sm">
                    {identity.tanggal}
                  </div>
                </div>

                <div className="flex items-start md:items-center gap-2 text-xs md:text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg mt-4 border border-blue-100 dark:border-blue-800/50">
                  <ShieldCheck size={18} className="text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5 md:mt-0" />
                  <p>* Data yang Anda masukkan akan kami jaga kerahasiaannya.</p>
                </div>

                <div className="pt-6">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    Lanjut <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2: PILIHAN (VIDEO ATAU SURVEI) */}
          {step === 'choice' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 p-6 md:p-10 text-center animate-in fade-in zoom-in-95 duration-300 max-w-2xl mx-auto transition-colors duration-300">
              <h2 className="text-xl md:text-2xl font-bold text-blue-900 dark:text-white mb-2">Halo, {identity.nama}!</h2>
              <p className="text-sm md:text-base text-blue-600 dark:text-gray-400 mb-8">Data Anda telah disimpan. Apa yang ingin Anda lakukan selanjutnya?</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setStep('video')}
                  className="group relative overflow-hidden bg-white dark:bg-gray-800 border-2 border-blue-100 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-2xl p-6 transition-all hover:shadow-md flex flex-col items-center gap-4"
                >
                  <div className="w-16 h-16 bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-500 transition-colors">
                    <Play size={28} fill="currentColor" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-blue-900 dark:text-white">Tonton Video</h3>
                    <p className="text-xs md:text-sm text-blue-500 dark:text-gray-400 mt-1">Lihat video instruksi/materi terlebih dahulu</p>
                  </div>
                </button>

                <button
                  onClick={() => setStep('survey')}
                  className="group relative overflow-hidden bg-white dark:bg-gray-800 border-2 border-blue-100 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-2xl p-6 transition-all hover:shadow-md flex flex-col items-center gap-4"
                >
                  <div className="w-16 h-16 bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-500 transition-colors">
                    <FileText size={28} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-blue-900 dark:text-white">Isi Kuesioner</h3>
                    <p className="text-xs md:text-sm text-blue-500 dark:text-gray-400 mt-1">Langsung mulai mengisi kuesioner UEQ</p>
                  </div>
                </button>
              </div>
              
              <button 
                onClick={() => setStep('identity')}
                className="mt-8 text-sm text-blue-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-gray-300 font-medium underline underline-offset-4 transition-colors"
              >
                Kembali edit identitas
              </button>
            </div>
          )}

          {/* STEP 3: VIDEO */}
          {step === 'video' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl mx-auto transition-colors duration-300">
              <div className="p-5 md:p-6 border-b border-blue-50 dark:border-gray-700 flex items-start gap-4">
                <button 
                  onClick={() => setStep('choice')}
                  className="mt-0.5 p-2 bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-gray-600 transition-colors flex-shrink-0"
                  aria-label="Kembali"
                >
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-blue-900 dark:text-white">Video Materi</h2>
                  <p className="text-xs md:text-sm text-blue-500 dark:text-gray-400 mt-1">Silakan tonton video di bawah ini sebelum mengisi kuesioner.</p>
                </div>
              </div>
              
              {/* Video Container (16:9 Aspect Ratio) */}
              <div className="relative w-full pb-[56.25%] bg-black">
                {/* Ganti src dengan link embed video YouTube yang sebenarnya */}
                <iframe 
                  className="absolute top-0 left-0 w-full h-full"
                  src="https://www.youtube.com/embed/PkXtDEanIME" 
                  title="Video Materi" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>

              <div className="p-4 md:p-6 flex flex-col sm:flex-row justify-between items-center gap-4 bg-blue-50/30 dark:bg-gray-800/50">
                <button 
                  onClick={requestToTryApp}
                  className="bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-2.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm w-full sm:w-auto order-2 sm:order-1"
                >
                  <MessageCircle size={20} /> Ingin mencoba?
                </button>
                <button
                  onClick={() => setStep('survey')}
                  className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold py-2.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm order-1 sm:order-2 w-full sm:w-auto"
                >
                  Lanjut ke Kuesioner <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SURVEI UEQ */}
          {step === 'survey' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 p-5 md:p-8 transition-colors duration-300">
                <div className="mb-6 md:mb-8 border-b border-blue-100 dark:border-gray-700 pb-6">
                  <h2 className="text-xl md:text-3xl font-bold text-blue-900 dark:text-white mb-3 leading-tight">
                    Kuesioner Media Pengenalan Neuroanatomy Berbasis Virtual Reality
                  </h2>
                  <p className="text-sm md:text-base text-blue-600 dark:text-gray-400">
                    Silakan nilai produk/sistem dengan menggeser slider ke arah kata yang paling mendeskripsikan pengalaman Anda.
                    Angka 4 berarti <span className="font-semibold text-blue-800 dark:text-gray-200">Netral</span>. Semakin mendekati ujung, semakin kuat kesan Anda terhadap kata tersebut.
                  </p>
                  <div className="flex items-start md:items-center gap-2 text-xs md:text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg mt-4 inline-flex border border-blue-100 dark:border-blue-800/50">
                    <ShieldCheck size={16} className="text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5 md:mt-0" />
                    <p>* Data yang Anda masukkan akan kami jaga kerahasiaannya.</p>
                  </div>
                </div>

                <div className="space-y-6 md:space-y-8">
                  {ueqItems.map((item, index) => {
                    const currentValue = surveyData.find(s => s.id === item.id)?.value || 4;
                    const currentDescription = getScaleDescription(currentValue, item.left, item.right);
                    
                    return (
                      <div key={item.id} className="bg-blue-50/40 dark:bg-gray-700/30 rounded-2xl p-4 md:p-6 border border-blue-100 dark:border-gray-700 transition-all hover:border-blue-300 dark:hover:border-gray-500 hover:shadow-sm">
                        <div className="mb-4">
                          <span className="inline-block px-2.5 py-1 bg-blue-100 dark:bg-gray-600 text-blue-700 dark:text-gray-200 text-xs font-bold rounded-md mb-2">
                            Pertanyaan {index + 1}
                          </span>
                          <p className="text-blue-900 dark:text-white font-medium text-base md:text-lg leading-snug">{item.question}</p>
                        </div>

                        <div className="flex justify-between text-xs md:text-sm font-semibold text-blue-800 dark:text-gray-300 mb-4 mt-6 gap-2">
                          <span className="text-left flex-1 leading-tight">{item.left}</span>
                          <span className="text-center text-blue-400 dark:text-gray-500 font-mono text-[10px] md:text-xs hidden sm:block flex-1">Skala 1 - 7</span>
                          <span className="text-right flex-1 leading-tight">{item.right}</span>
                        </div>
                        
                        <div className="relative px-1 md:px-2">
                          {/* Custom Slider */}
                          <input
                            type="range"
                            min="1"
                            max="7"
                            step="1"
                            value={currentValue}
                            onChange={(e) => handleSliderChange(item.id, parseInt(e.target.value))}
                            className="w-full h-2.5 bg-blue-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600 dark:accent-blue-400"
                          />
                          
                          {/* Scale markers */}
                          <div className="flex justify-between mt-2 px-1 text-xs font-bold text-blue-400 dark:text-gray-500">
                            <span>1</span>
                            <span>2</span>
                            <span>3</span>
                            <span>4</span>
                            <span>5</span>
                            <span>6</span>
                            <span>7</span>
                          </div>
                        </div>

                        {/* Dynamic Description */}
                        <div className="mt-5 text-center">
                          <span className="inline-block bg-white dark:bg-gray-800 border border-blue-200 dark:border-gray-600 px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold text-blue-700 dark:text-blue-300 shadow-sm transition-colors">
                            {currentDescription}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {submitError && (
                  <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50 rounded-xl text-sm">
                    {submitError}
                  </div>
                )}

                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-between items-center border-t border-blue-100 dark:border-gray-700 pt-8">
                  <button 
                    onClick={() => setStep('choice')}
                    className="text-blue-500 dark:text-gray-400 font-medium hover:text-blue-700 dark:hover:text-gray-200 px-4 py-2 order-2 sm:order-1 w-full sm:w-auto text-center transition-colors"
                    disabled={isSubmitting}
                  >
                    Kembali ke Pilihan
                  </button>
                  
                  {isSubmitting ? (
                    <div className="w-full sm:w-auto order-1 sm:order-2 flex flex-col items-center bg-blue-50 dark:bg-gray-800 p-4 rounded-xl border border-blue-100 dark:border-gray-700 shadow-sm min-w-[280px]">
                      <div className="text-sm font-bold text-blue-900 dark:text-white mb-1">
                        Menyimpan Data...
                      </div>
                      <div className="text-xs text-blue-600 dark:text-gray-400 mb-3 text-center">
                        Terima kasih sudah menyempatkan waktu Anda!
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-1 overflow-hidden">
                        <div 
                          className="bg-blue-600 dark:bg-blue-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <div className="text-[10px] font-bold text-blue-500 dark:text-blue-400 self-end">
                        {uploadProgress}%
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={submitAllData}
                      className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold py-3.5 px-10 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm order-1 sm:order-2 text-base md:text-lg"
                    >
                      Submit Jawaban <Send size={20} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: SUCCESS & WHATSAPP FEEDBACK */}
          {step === 'success' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 p-6 md:p-10 text-center animate-in zoom-in-95 duration-500 max-w-2xl mx-auto transition-colors duration-300">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-500 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={40} />
              </div>
              <h2 className="text-2xl font-bold text-blue-900 dark:text-white mb-3">Terima Kasih!</h2>
              <p className="text-sm md:text-base text-blue-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                Data kuesioner Anda telah berhasil disimpan ke dalam sistem kami. Masukan Anda sangat berarti untuk penelitian ini.
              </p>
              
              {/* Form Masukan & Saran via WhatsApp */}
              <div className="mt-8 mb-8 max-w-md mx-auto bg-blue-50/50 dark:bg-gray-900/50 p-5 md:p-6 rounded-2xl border border-blue-100 dark:border-gray-700 text-left">
                <label className="block text-sm font-semibold text-blue-800 dark:text-gray-200 mb-2">
                  Punya Masukan atau Saran?
                </label>
                <p className="text-xs text-blue-500 dark:text-gray-400 mb-3">
                  Bantu kami menjadi lebih baik dengan mengirimkan saran Anda langsung melalui WhatsApp.
                </p>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Tulis saran Anda di sini..."
                  className="w-full p-3 bg-white dark:bg-gray-800 border border-blue-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 outline-none resize-none h-24 mb-4 dark:text-white transition-colors text-sm"
                />
                <button
                  onClick={sendToWhatsApp}
                  className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm text-sm md:text-base"
                >
                  <MessageCircle size={20} /> Kirim Saran via WhatsApp
                </button>
              </div>

              <div className="border-t border-blue-100 dark:border-gray-700 pt-6">
                <button
                  onClick={() => {
                    try {
                      setIdentity({
                        nama: '',
                        asal: '',
                        tanggal: new Date().toLocaleDateString('id-ID'),
                        fakultas: ''
                      });
                      setSurveyData(ueqItems.map(item => ({ id: item.id, value: 4 })));
                      setFeedback('');
                      setStep('identity');
                    } catch (error) {
                      console.error('Error resetting survey:', error);
                    }
                  }}
                  className="bg-blue-50 dark:bg-gray-700 text-blue-700 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-gray-600 font-semibold py-2.5 px-6 rounded-xl transition-colors text-sm md:text-base"
                >
                  Isi Survei Baru
                </button>
              </div>
            </div>
          )}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
