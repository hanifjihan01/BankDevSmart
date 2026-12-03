import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  Image,
  Modal,
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

const PRIMARY = '#1456A0';
const INK = '#25243a';
const MUTED = '#777783';
const DEMO_USERNAME = 'demo';
const DEMO_PASSWORD = '123456';
const DEMO_PIN = '123456';
const DEMO_UPLOAD_SAMPLES = {
  'Foto KTP': [
    { kind: 'image', source: require('../assets/images/valid-guideline-ktp.png'), name: 'foto-ktp-simulasi.png', size: 428000 },
    { kind: 'image', source: require('../assets/images/selfie_ktp_correct_1.png'), name: 'foto-ktp-simulasi-2.png', size: 512000 },
  ],
  'Foto selfie': [
    { kind: 'image', source: require('../assets/images/dukcapil_correct_selfie.png'), name: 'foto-selfie-simulasi.png', size: 386000 },
    { kind: 'image', source: require('../assets/images/selfie_ktp_correct_2.png'), name: 'foto-selfie-simulasi-2.png', size: 465000 },
  ],
  'Dokumen penghasilan': [
    { kind: 'document', source: require('../assets/images/ic_valid_slipgaji.png'), name: 'slip-gaji-simulasi.pdf', size: 284000 },
    { kind: 'document', source: require('../assets/images/pdf.png'), name: 'dokumen-penghasilan-simulasi.pdf', size: 196000 },
  ],
};
const STAGES = {
  only: [
    { id: 'personal', title: 'Data Pribadi', fields: [['Nama lengkap', 'text'], ['NIK', 'number'], ['Tanggal lahir', 'date'], ['Nomor handphone', 'phone'], ['Email', 'email'], ['Alamat sesuai KTP', 'text']] },
    { id: 'npwp', title: 'Data NPWP', fields: [['Memiliki NPWP?', 'choice', ['Ya', 'Tidak']], ['Nomor NPWP', 'number']] },
    { id: 'work', title: 'Data Pekerjaan', fields: [['Jenis pekerjaan', 'choice', ['Pegawai swasta', 'Wiraswasta', 'Profesional', 'Lainnya']], ['Nama perusahaan', 'text'], ['Jabatan', 'text'], ['Lama bekerja', 'choice', ['Kurang dari 1 tahun', '1–3 tahun', 'Lebih dari 3 tahun']], ['Penghasilan bulanan', 'choice', ['Di bawah Rp5 juta', 'Rp5–10 juta', 'Di atas Rp10 juta']]] },
    { id: 'workPrevious', title: 'Data Pekerjaan Sebelumnya', optional: true, fields: [['Pernah bekerja sebelumnya?', 'choice', ['Ya', 'Tidak']], ['Nama perusahaan sebelumnya', 'text'], ['Jabatan sebelumnya', 'text']] },
    { id: 'emergency', title: 'Kontak Darurat', fields: [['Nama kontak darurat', 'text'], ['Hubungan', 'choice', ['Orang tua', 'Pasangan', 'Saudara', 'Teman']], ['Nomor telepon', 'phone']] },
    { id: 'additionalCard', title: 'Kartu Tambahan', optional: true, fields: [['Ajukan kartu tambahan?', 'choice', ['Ya', 'Tidak']], ['Nama pemegang kartu tambahan', 'text'], ['Hubungan dengan pemegang kartu', 'text']] },
    { id: 'payment', title: 'Fasilitas Pembayaran Otomatis', optional: true, fields: [['Aktifkan pembayaran otomatis?', 'choice', ['Ya', 'Tidak']], ['Sumber rekening', 'choice', ['Rekening BankSmartDev', 'Bank lain']]] },
    { id: 'facility', title: 'Fasilitas Tambahan', optional: true, fields: [['Tertarik fasilitas perlindungan?', 'choice', ['Ya', 'Tidak']]] },
    { id: 'insurance', title: 'Informasi Asuransi', optional: true, fields: [['Pilih perlindungan', 'choice', ['Perlindungan jiwa', 'Tidak memilih']]] },
    { id: 'heirs', title: 'Data Ahli Waris', optional: true, fields: [['Nama ahli waris', 'text'], ['Hubungan keluarga', 'choice', ['Pasangan', 'Anak', 'Orang tua', 'Saudara']]] },
    { id: 'documents', title: 'Unggah Dokumen', fields: [['Foto KTP', 'upload'], ['Foto selfie', 'upload'], ['Dokumen penghasilan', 'upload']] },
  ],
  bundling: [
    { id: 'personal', title: 'Data Pribadi', fields: [['Nama lengkap', 'text'], ['NIK', 'number'], ['Tanggal lahir', 'date'], ['Nomor handphone', 'phone'], ['Email', 'email'], ['Alamat sesuai KTP', 'text']] },
    { id: 'npwp', title: 'Data NPWP', fields: [['Memiliki NPWP?', 'choice', ['Ya', 'Tidak']], ['Nomor NPWP', 'number']] },
    { id: 'work', title: 'Data Pekerjaan', fields: [['Jenis pekerjaan', 'choice', ['Pegawai swasta', 'Wiraswasta', 'Profesional', 'Lainnya']], ['Nama perusahaan', 'text'], ['Jabatan', 'text'], ['Lama bekerja', 'choice', ['Kurang dari 1 tahun', '1–3 tahun', 'Lebih dari 3 tahun']], ['Penghasilan bulanan', 'choice', ['Di bawah Rp5 juta', 'Rp5–10 juta', 'Di atas Rp10 juta']]] },
    { id: 'workPrevious', title: 'Data Pekerjaan Sebelumnya', optional: true, fields: [['Pernah bekerja sebelumnya?', 'choice', ['Ya', 'Tidak']], ['Nama perusahaan sebelumnya', 'text'], ['Jabatan sebelumnya', 'text']] },
    { id: 'emergency', title: 'Kontak Darurat', fields: [['Nama kontak darurat', 'text'], ['Hubungan', 'choice', ['Orang tua', 'Pasangan', 'Saudara', 'Teman']], ['Nomor telepon', 'phone']] },
    { id: 'additionalCard', title: 'Kartu Tambahan', optional: true, fields: [['Ajukan kartu tambahan?', 'choice', ['Ya', 'Tidak']], ['Nama pemegang kartu tambahan', 'text'], ['Hubungan dengan pemegang kartu', 'text']] },
    { id: 'payment', title: 'Fasilitas Pembayaran Otomatis', optional: true, fields: [['Aktifkan pembayaran otomatis?', 'choice', ['Ya', 'Tidak']], ['Sumber rekening', 'choice', ['Rekening BankSmartDev', 'Bank lain']]] },
    { id: 'transaction', title: 'Data Transaksi & Rekening', fields: [['Tujuan pembukaan rekening', 'choice', ['Transaksi harian', 'Menabung', 'Gaji', 'Lainnya']], ['Sumber dana', 'choice', ['Gaji', 'Usaha', 'Investasi', 'Lainnya']], ['Perkiraan transaksi bulanan', 'choice', ['Di bawah Rp10 juta', 'Rp10–50 juta', 'Di atas Rp50 juta']]] },
    { id: 'facility', title: 'Fasilitas Tambahan', optional: true, fields: [['Tertarik fasilitas perlindungan?', 'choice', ['Ya', 'Tidak']]] },
    { id: 'insurance', title: 'Informasi Asuransi', optional: true, fields: [['Pilih perlindungan', 'choice', ['Perlindungan jiwa', 'Tidak memilih']]] },
    { id: 'heirs', title: 'Data Ahli Waris', optional: true, fields: [['Nama ahli waris', 'text'], ['Hubungan keluarga', 'choice', ['Pasangan', 'Anak', 'Orang tua', 'Saudara']]] },
    { id: 'documents', title: 'Unggah Dokumen', fields: [['Foto KTP', 'upload'], ['Foto selfie', 'upload'], ['Dokumen penghasilan', 'upload']] },
  ],
};

const defaults = {
  'personal.Nama lengkap': 'Andi Pratama',
  'personal.NIK': '3174010101900001',
  'personal.Tanggal lahir': '01/01/1990',
  'personal.Nomor handphone': '081234567890',
  'personal.Email': 'andi@example.com',
  'personal.Alamat sesuai KTP': 'Jl. Contoh No. 10, Jakarta',
  'npwp.Memiliki NPWP?': 'Ya',
  'npwp.Nomor NPWP': '12.345.678.9-012.000',
  'work.Jenis pekerjaan': 'Pegawai swasta',
  'work.Nama perusahaan': 'Perusahaan Contoh',
  'work.Jabatan': 'Programmer',
  'work.Lama bekerja': '1–3 tahun',
  'work.Penghasilan bulanan': 'Rp5–10 juta',
  'workPrevious.Pernah bekerja sebelumnya?': 'Tidak',
  'emergency.Nama kontak darurat': 'Budi Pratama',
  'emergency.Hubungan': 'Saudara',
  'emergency.Nomor telepon': '081298765432',
  'additionalCard.Ajukan kartu tambahan?': 'Tidak',
  'payment.Aktifkan pembayaran otomatis?': 'Tidak',
  'transaction.Tujuan pembukaan rekening': 'Transaksi harian',
  'transaction.Sumber dana': 'Gaji',
  'transaction.Perkiraan transaksi bulanan': 'Di bawah Rp10 juta',
  'facility.Tertarik fasilitas perlindungan?': 'Tidak',
  'insurance.Pilih perlindungan': 'Tidak memilih',
  'heirs.Nama ahli waris': 'Budi Pratama',
  'heirs.Hubungan keluarga': 'Saudara',
};

function ActionButton({ title, onPress, secondary = false, disabled = false }) {
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.action, secondary && styles.secondaryAction, disabled && styles.disabled]}>
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>{title}</Text>
    </TouchableOpacity>
  );
}

function BankSmartDevLogo({ size = 100 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 88 88" accessibilityLabel="BankSmartDev logo">
      <Circle cx="44" cy="44" r="41" fill={PRIMARY} />
      <Path d="M19 35L44 20L69 35H19Z" fill="#fff" />
      <Path
        d="M23 39H65M27 43V61M61 43V61M23 65H65"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M41 46L35 52L41 58M47 46L44 52L47 58M51 46L57 52L51 58"
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CreditCardArtwork({ count = 1 }) {
  const Card = ({ x, y, faded = false }) => (
    <>
      <Rect x={x} y={y} width="238" height="150" rx="18" fill={faded ? '#1671bd' : 'url(#bankSmartCardGradient)'} />
      <Path d={`M${x + 130} ${y}h90a18 18 0 0 1 18 18v18h-86z`} fill="#ffffff" opacity="0.12" />
      <Circle cx={x + 204} cy={y + 36} r="12" fill="#f4b942" opacity="0.95" />
      <Circle cx={x + 218} cy={y + 36} r="12" fill="#e95a65" opacity="0.88" />
      <Rect x={x + 19} y={y + 48} width="39" height="29" rx="6" fill="#f5d47b" />
      <Path d={`M${x + 32} ${y + 49}v27m-12-14h38`} stroke="#d7a73f" strokeWidth="2" />
      <SvgText x={x + 18} y={y + 27} fill="#ffffff" fontSize="10" fontWeight="700" letterSpacing="1.1">BANKSMARTDEV</SvgText>
      <SvgText x={x + 19} y={y + 102} fill="#ffffff" fontSize="12" fontWeight="600" letterSpacing="2.4">••••  ••••  ••••  1234</SvgText>
      <SvgText x={x + 19} y={y + 128} fill="#dcecff" fontSize="8" fontWeight="500" letterSpacing="0.7">SMART BANKING</SvgText>
      <SvgText x={x + 184} y={y + 130} fill="#ffffff" fontSize="11" fontWeight="700">VISA</SvgText>
    </>
  );

  return (
    <Svg width="100%" height={count > 1 ? 150 : 132} viewBox="0 0 300 170" accessibilityLabel={`${count} kartu kredit BankSmartDev`}>
      <Defs>
        <LinearGradient id="bankSmartCardGradient" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#2377c8" />
          <Stop offset="1" stopColor="#103d78" />
        </LinearGradient>
      </Defs>
      {count > 1 && <Card x={56} y={5} faded />}
      <Card x={count > 1 ? 8 : 31} y={count > 1 ? 17 : 9} />
    </Svg>
  );
}

export default function BankSmartDev() {
  const [screen, setScreen] = useState('splash');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const passwordInput = useRef(null);
  const [pendingUpload, setPendingUpload] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [pinError, setPinError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flow, setFlow] = useState('only');
  const [step, setStep] = useState(-1);
  const [values, setValues] = useState(defaults);
  const [product, setProduct] = useState('BankSmartDev Mastercard');
  const [otp, setOtp] = useState('');
  const [signed, setSigned] = useState(false);
  const stages = STAGES[flow];
  const progress = useMemo(() => step < 0 ? 0 : Math.round(((step + 1) / (stages.length + 5)) * 100), [step, stages.length]);

  useEffect(() => {
    if (screen !== 'splash') return undefined;
    const timer = setTimeout(() => setScreen('login'), 1800);
    return () => clearTimeout(timer);
  }, [screen]);

  const advance = () => {
    if (screen === 'splash' || screen === 'login' || screen === 'pin') { return; }
    if (screen === 'home') { setScreen('product'); return; }
    if (screen === 'product') { setScreen('description'); return; }
    if (screen === 'description') { setStep(0); setScreen('form'); return; }
    if (screen === 'form') {
      if (step + 1 < stages.length) setStep(step + 1);
      else setScreen('summary');
      return;
    }
    if (screen === 'summary') { setScreen('otp'); return; }
    if (screen === 'otp') { setScreen('privy'); return; }
    if (screen === 'privy') { setSigned(true); setScreen(flow === 'bundling' ? 'account' : 'done'); return; }
    if (screen === 'account') { setScreen('done'); }
  };

  const next = () => {
    if (isSubmitting) return;
    const shouldShowLoading = ['form', 'summary', 'otp', 'privy', 'account'].includes(screen);
    if (!shouldShowLoading) {
      advance();
      return;
    }
    Keyboard.dismiss();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      advance();
    }, 850);
  };

  const goBack = () => {
    if (screen === 'home') setScreen('pin');
    else if (screen === 'pin') setScreen('login');
    else if (screen === 'product') setScreen('home');
    else if (screen === 'description') setScreen('product');
    else if (screen === 'form' && step > 0) setStep(step - 1);
    else if (screen === 'form') setScreen('description');
    else if (screen === 'summary') { setStep(stages.length - 1); setScreen('form'); }
    else if (screen === 'otp') setScreen('summary');
    else if (screen === 'privy') setScreen('otp');
    else if (screen === 'account') setScreen('privy');
    else if (screen === 'done') setScreen(flow === 'bundling' ? 'account' : 'privy');
  };

  const submitLogin = () => {
    if (isSubmitting) return;
    if (username.trim().toLowerCase() === DEMO_USERNAME && password === DEMO_PASSWORD) {
      Keyboard.dismiss();
      setLoginError('');
      setPin('');
      setPinError('');
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setScreen('pin');
      }, 850);
      return;
    }
    setLoginError('Username atau password salah. Gunakan akun demo di bawah.');
  };

  const submitPin = () => {
    if (isSubmitting) return;
    if (pin === DEMO_PIN) {
      Keyboard.dismiss();
      setPinError('');
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setScreen('home');
      }, 850);
      return;
    }
    setPinError('PIN salah. Gunakan PIN demo yang ditampilkan di bawah.');
  };

  const confirmLogout = () => {
    Alert.alert('Keluar dari akun?', 'Kamu akan kembali ke halaman login dan data demo direset.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          Keyboard.dismiss();
          setUsername('');
          setPassword('');
          setPin('');
          setOtp('');
          setPinError('');
          setLoginError('');
          setSigned(false);
          setStep(-1);
          setFlow('only');
          setProduct('BankSmartDev Mastercard');
          setValues(defaults);
          setPendingUpload(null);
          setIsSubmitting(false);
          setScreen('login');
        },
      },
    ]);
  };

  const setField = (stageId, label, value) => setValues(current => ({ ...current, [`${stageId}.${label}`]: value }));
  const handleUpload = (stageId, label) => {
    setPendingUpload({ fieldKey: `${stageId}.${label}`, label, sampleIndex: 0 });
  };
  const chooseAnotherUploadSample = () => {
    setPendingUpload(current => {
      if (!current) return current;
      const samples = DEMO_UPLOAD_SAMPLES[current.label] || [];
      return { ...current, sampleIndex: (current.sampleIndex + 1) % Math.max(samples.length, 1) };
    });
  };
  const confirmUpload = () => {
    if (!pendingUpload) return;
    const sample = DEMO_UPLOAD_SAMPLES[pendingUpload.label]?.[pendingUpload.sampleIndex];
    if (!sample) return;
    setValues(current => ({ ...current, [pendingUpload.fieldKey]: sample }));
    setPendingUpload(null);
  };
  const formatFileSize = size => {
    if (!size) return '';
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(size / 1024))} KB`;
  };
  const pendingUploadSamples = pendingUpload ? DEMO_UPLOAD_SAMPLES[pendingUpload.label] || [] : [];
  const activeUploadSample = pendingUploadSamples[pendingUpload?.sampleIndex || 0];
  const currentStage = stages[Math.max(step, 0)];

  const renderField = (stage, [label, type, options]) => {
    const key = `${stage.id}.${label}`;
    if (type === 'choice') return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.options}>
          {options.map(option => <TouchableOpacity key={option} onPress={() => setField(stage.id, label, option)} style={[styles.option, values[key] === option && styles.selectedOption]}><Text style={[styles.optionText, values[key] === option && styles.selectedOptionText]}>{option}</Text></TouchableOpacity>)}
        </View>
      </View>
    );
    if (type === 'upload') return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.uploadCard}>
          {values[key]?.kind === 'image' ? (
            <Image source={values[key].source} style={styles.uploadThumbnail} resizeMode="cover" />
          ) : (
            <View style={styles.uploadFileIcon}>
              <Text style={styles.uploadFileType}>{values[key]?.kind === 'document' ? 'PDF' : 'JPG'}</Text>
            </View>
          )}
          <View style={styles.uploadDetails}>
            <Text style={styles.uploadFileTitle} numberOfLines={1}>
              {values[key]?.name || (label.toLowerCase().includes('foto') ? 'Belum ada foto' : 'Belum ada dokumen')}
            </Text>
            <Text style={styles.uploadFileMeta} numberOfLines={1}>
              {values[key] ? `${values[key].kind === 'image' ? 'Foto' : 'PDF'}${formatFileSize(values[key].size) ? ` · ${formatFileSize(values[key].size)}` : ''} · Tersimpan lokal` : label.toLowerCase().includes('foto') ? 'JPG atau PNG · Tersimpan lokal' : 'Pilih dokumen PDF'}
            </Text>
            {values[key] && (
              <TouchableOpacity onPress={() => setField(stage.id, label, null)} accessibilityRole="button">
                <Text style={styles.uploadRemove}>Hapus file</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => handleUpload(stage.id, label)}
            style={styles.uploadButton}
            accessibilityRole="button"
            accessibilityLabel={label.toLowerCase().includes('foto') ? 'Pilih foto' : 'Pilih dokumen PDF'}
          >
            <Text style={styles.uploadButtonText}>{values[key] ? 'GANTI' : 'PILIH'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
    return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <TextInput value={values[key] || ''} onChangeText={value => setField(stage.id, label, value)} keyboardType={type === 'number' || type === 'phone' ? 'phone-pad' : 'default'} placeholder={`Masukkan ${label.toLowerCase()}`} placeholderTextColor="#999" style={styles.input} />
      </View>
    );
  };

  const pageTitle = screen === 'splash' ? 'BankSmartDev' : screen === 'login' ? 'Login' : screen === 'pin' ? 'Verifikasi PIN' : screen === 'home' ? 'BankSmartDev' : screen === 'product' ? 'Pilih Kartu Kredit' : screen === 'description' ? 'Informasi Produk' : screen === 'form' ? currentStage.title : screen === 'summary' ? 'Ringkasan Pengajuan' : screen === 'otp' ? 'Verifikasi OTP' : screen === 'privy' ? 'Tanda Tangan Digital' : screen === 'account' ? 'Pembukaan Rekening' : 'Pengajuan Selesai';
  const stepNumber = screen === 'form' ? step + 1 : screen === 'summary' ? stages.length + 1 : screen === 'otp' ? stages.length + 2 : screen === 'privy' ? stages.length + 3 : screen === 'account' ? stages.length + 4 : screen === 'done' ? stages.length + 5 : 0;

  return (
    <SafeAreaView style={[styles.safe, screen === 'splash' && styles.splashSafe, (screen === 'login' || screen === 'pin') && styles.loginSafe]}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      {screen !== 'splash' && screen !== 'login' && screen !== 'pin' && <View style={styles.header}>
        <View><Text style={styles.brand}>BankSmartDev</Text><Text style={styles.headerTitle}>{pageTitle}</Text></View>
        <View style={styles.headerActions}>
          <View style={styles.demoPill}><Text style={styles.demoText}>DEMO</Text></View>
          <TouchableOpacity onPress={confirmLogout} style={styles.logoutButton} accessibilityRole="button" accessibilityLabel="Keluar dari akun">
            <Text style={styles.logoutGlyph}>↪</Text>
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </View>}
      {screen !== 'splash' && screen !== 'login' && screen !== 'pin' && screen !== 'home' && screen !== 'done' && <View style={styles.progressWrap}><View style={styles.progressTrack}><View style={[styles.progressBar, { width: `${Math.min(progress || 5, 100)}%` }]} /></View><Text style={styles.progressText}>{stepNumber} / {stages.length + 5}</Text></View>}

      <ScrollView contentContainerStyle={screen === 'splash' ? styles.splashScrollContent : screen === 'login' || screen === 'pin' ? styles.loginScrollContent : styles.content} keyboardShouldPersistTaps="handled">
        {screen === 'splash' && <View style={styles.splashContent}>
          <BankSmartDevLogo size={116} />
          <Text style={styles.splashBrand}>BankSmartDev</Text>
          <Text style={styles.splashTagline}>Smart banking, built for everyone</Text>
          <View style={styles.splashLoading}>
            <ActivityIndicator size="small" color={PRIMARY} />
            <Text style={styles.splashLoadingText}></Text>
          </View>
          <Text style={styles.splashFootnote}>DEMO OFFLINE · TANPA BACKEND</Text>
        </View>}
        {screen === 'login' && <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.loginContent}>
            <View style={styles.loginLogoContainer}>
              <BankSmartDevLogo size={100} />
              <Text style={styles.loginWordmark}>BankSmartDev</Text>
            </View>
            <Text style={styles.loginHeading}>Masuk ke BankSmartDev</Text>
            <Text style={styles.loginSubheading}>Gunakan akun demo untuk melanjutkan simulasi.</Text>
            <TextInput
              style={styles.loginInput}
              placeholder="Username"
              placeholderTextColor="#323232"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              value={username}
              editable={!isSubmitting}
              onChangeText={value => { setUsername(value); setLoginError(''); }}
              onSubmitEditing={() => passwordInput.current?.focus()}
              accessibilityLabel="Username"
            />
            <View style={styles.loginPasswordWrapper}>
              <TextInput
                ref={passwordInput}
                style={[styles.loginInput, styles.loginPasswordInput]}
                placeholder="Password"
                placeholderTextColor="#323232"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!showPassword}
                returnKeyType="go"
                value={password}
                editable={!isSubmitting}
                onChangeText={value => { setPassword(value); setLoginError(''); }}
                onSubmitEditing={submitLogin}
                accessibilityLabel="Password"
              />
              <TouchableOpacity
                style={styles.passwordVisibility}
                onPress={() => setShowPassword(value => !value)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                <Text style={styles.passwordVisibilityText}>{showPassword ? '◉' : '◎'}</Text>
              </TouchableOpacity>
            </View>
            {!!loginError && <Text style={styles.loginError}>{loginError}</Text>}
            <TouchableOpacity style={[styles.loginButton, isSubmitting && styles.disabled]} onPress={submitLogin} disabled={isSubmitting} accessibilityRole="button">
              <Text style={styles.loginButtonText}>LOGIN</Text>
            </TouchableOpacity>
            <View style={styles.demoAccountCard}>
              <Text style={styles.demoAccountTitle}>AKUN DEMO</Text>
              <Text style={styles.demoAccountText}>Username: {DEMO_USERNAME}</Text>
              <Text style={styles.demoAccountText}>Password: {DEMO_PASSWORD}</Text>
            </View>
          </View>
        </TouchableWithoutFeedback>}

        {screen === 'pin' && <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.loginContent}>
            <View style={styles.loginLogoContainer}>
              <BankSmartDevLogo size={100} />
              <Text style={styles.loginWordmark}>BankSmartDev</Text>
            </View>
            <Text style={styles.loginHeading}>Verifikasi PIN</Text>
            <Text style={styles.loginSubheading}>Masukkan PIN untuk melanjutkan sebagai {DEMO_USERNAME}.</Text>
            <TextInput
              style={[styles.loginInput, styles.authPinInput]}
              placeholder="PIN 6 digit"
              placeholderTextColor="#777783"
              keyboardType="number-pad"
              maxLength={6}
              secureTextEntry
              value={pin}
              editable={!isSubmitting}
              onChangeText={value => { setPin(value.replace(/\D/g, '').slice(0, 6)); setPinError(''); }}
              onSubmitEditing={submitPin}
              accessibilityLabel="PIN"
            />
            {!!pinError && <Text style={styles.loginError}>{pinError}</Text>}
            <TouchableOpacity style={[styles.loginButton, isSubmitting && styles.disabled]} onPress={submitPin} disabled={isSubmitting} accessibilityRole="button">
              <Text style={styles.loginButtonText}>LANJUTKAN</Text>
            </TouchableOpacity>
            <View style={styles.demoAccountCard}>
              <Text style={styles.demoAccountTitle}>PIN DEMO</Text>
              <Text style={styles.demoAccountText}>{DEMO_PIN}</Text>
            </View>
            <TouchableOpacity style={styles.pinBackButton} onPress={goBack} accessibilityRole="button">
              <Text style={styles.pinBackText}>Kembali ke login</Text>
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>}

        {screen === 'home' && <>
          <Text style={styles.heroTitle}>Selamat datang, Andi</Text><Text style={styles.body}>Pilih simulasi onboarding yang ingin dijalankan.</Text>
          <TouchableOpacity onPress={() => { setFlow('only'); setScreen('product'); }} style={styles.flowCard}><CreditCardArtwork count={1} /><Text style={styles.cardEyebrow}>KARTU KREDIT</Text><Text style={styles.cardTitle}>CC Only · 1 Kartu</Text><Text style={styles.body}>Pengajuan satu kartu kredit tanpa bundling rekening.</Text><Text style={styles.cardLink}>Mulai pengajuan →</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => { setFlow('bundling'); setScreen('product'); }} style={styles.flowCard}><CreditCardArtwork count={2} /><Text style={styles.cardEyebrow}>KARTU + REKENING</Text><Text style={styles.cardTitle}>CC Bundling · 2 Kartu</Text><Text style={styles.body}>Pengajuan kartu kredit sekaligus pembukaan rekening.</Text><Text style={styles.cardLink}>Mulai pengajuan →</Text></TouchableOpacity>
        </>}

        {screen === 'product' && <>
          <Text style={styles.heroTitle}>Pilih produk</Text><Text style={styles.body}>Pilih kartu yang ingin diajukan.</Text>
          {['BankSmartDev Mastercard', 'BankSmartDev Visa', 'BankSmartDev Syariah'].map(item => <TouchableOpacity key={item} onPress={() => setProduct(item)} style={[styles.productCard, product === item && styles.productSelected]}><View style={[styles.radio, product === item && styles.radioSelected]} /><View style={{ flex: 1 }}><Text style={styles.productName}>{item}</Text><Text style={styles.hint}>Fitur dan manfaat kartu kredit</Text></View><Text style={styles.arrow}>›</Text></TouchableOpacity>)}
        </>}

        {screen === 'description' && <><View style={styles.productHero}><Text style={styles.productHeroSmall}>KARTU KREDIT PILIHAN</Text><CreditCardArtwork count={flow === 'only' ? 1 : 2} /><Text style={styles.productHeroTitle}>{product}</Text></View><Text style={styles.sectionTitle}>Ringkasan produk</Text><Text style={styles.body}>Nikmati kemudahan transaksi dan pembayaran dengan layanan BankSmartDev. Simulasi ini menampilkan alur onboarding tanpa mengirim data ke backend.</Text><View style={styles.notice}><Text style={styles.noticeText}>Mode hardcode: data yang kamu isi hanya digunakan di layar demo ini.</Text></View></>}

        {screen === 'form' && <><Text style={styles.body}>{currentStage.optional ? 'Bagian ini opsional, kamu bisa lanjut tanpa mengisi.' : 'Lengkapi informasi berikut untuk melanjutkan.'}</Text>{currentStage.fields.map(field => renderField(currentStage, field))}</>}

        {screen === 'summary' && <><View style={styles.summaryTop}><Text style={styles.summaryRef}>NOMOR REFERENSI</Text><Text style={styles.summaryRefValue}>HARD-{flow === 'only' ? 'CC' : 'BND'}-000123</Text><Text style={styles.body}>{product} · {flow === 'only' ? 'CC Only' : 'CC Bundling'}</Text></View>{stages.map(stage => <View key={stage.id} style={styles.summarySection}><Text style={styles.sectionTitle}>{stage.title}</Text>{stage.fields.map(([label, type]) => <View key={label} style={styles.summaryRow}><Text style={styles.summaryLabel}>{label}</Text><Text style={styles.summaryValue}>{type === 'upload' ? values[`${stage.id}.${label}`]?.name || 'Belum dipilih' : values[`${stage.id}.${label}`] || '—'}</Text></View>)}<TouchableOpacity onPress={() => { setStep(stages.indexOf(stage)); setScreen('form'); }}><Text style={styles.editLink}>Ubah</Text></TouchableOpacity></View>)}</>}

        {screen === 'otp' && <><Text style={styles.heroTitle}>Verifikasi nomor handphone</Text><Text style={styles.body}>Kode demo dikirim ke nomor yang kamu daftarkan. Gunakan kode 123456 untuk melanjutkan.</Text><Text style={styles.label}>Kode OTP</Text><TextInput value={otp} onChangeText={text => setOtp(text.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} style={[styles.input, styles.pinInput]} placeholder="6 digit" placeholderTextColor="#aaa" /></>}

        {screen === 'privy' && <><View style={styles.statusIcon}><Text style={styles.statusIconText}>{signed ? '✓' : '✍'}</Text></View><Text style={styles.heroTitle}>Tanda tangan Privy</Text><Text style={styles.body}>Periksa dokumen pengajuan lalu lanjutkan simulasi tanda tangan digital.</Text><View style={styles.notice}><Text style={styles.noticeText}>Tidak ada OTP atau dokumen yang dikirim. Ini hanya simulasi alur Privy.</Text></View><TouchableOpacity style={styles.documentCard} onPress={() => setSigned(false)}><Text style={styles.documentIcon}>▤</Text><View><Text style={styles.productName}>Dokumen pengajuan kartu</Text><Text style={styles.hint}>Status: siap ditandatangani</Text></View></TouchableOpacity></>}

        {screen === 'account' && <><View style={styles.statusIcon}><Text style={styles.statusIconText}>✓</Text></View><Text style={styles.heroTitle}>Rekening berhasil disiapkan</Text><Text style={styles.body}>Tahap pembukaan rekening untuk simulasi bundling selesai.</Text><View style={styles.summaryTop}><Text style={styles.summaryRef}>JENIS REKENING</Text><Text style={styles.productName}>Rekening tabungan BankSmartDev</Text><Text style={styles.hint}>Nomor rekening demo: 8000 1234 5678</Text></View></>}

        {screen === 'done' && <><View style={styles.statusIcon}><Text style={styles.statusIconText}>✓</Text></View><Text style={styles.heroTitle}>Pengajuan selesai!</Text><Text style={styles.body}>Simulasi {flow === 'only' ? 'CC Only' : 'CC Bundling'} telah selesai. Nomor referensi kamu:</Text><View style={styles.summaryTop}><Text style={styles.summaryRef}>NOMOR REFERENSI</Text><Text style={styles.summaryRefValue}>HARD-{flow === 'only' ? 'CC' : 'BND'}-000123</Text><Text style={styles.body}>Status: Berhasil disubmit (simulasi)</Text></View><ActionButton title="KEMBALI KE BERANDA DEMO" onPress={() => { setScreen('home'); setStep(-1); setOtp(''); setSigned(false); }} /></>}
      </ScrollView>

      {screen !== 'splash' && screen !== 'done' && screen !== 'login' && screen !== 'pin' && <View style={styles.footer}>
        {screen !== 'home' && <ActionButton title="KEMBALI" secondary onPress={goBack} />}
        <ActionButton title={screen === 'form' && currentStage.optional ? 'LEWATI' : screen === 'summary' ? 'KIRIM PENGAJUAN' : screen === 'otp' ? 'VERIFIKASI' : screen === 'privy' ? 'TANDA TANGANI' : screen === 'account' ? 'SELESAI' : 'LANJUT'} onPress={next} disabled={isSubmitting || (screen === 'otp' ? otp.length !== 6 : false)} />
      </View>}
      {screen !== 'splash' && <Text style={styles.footerNote}>BANKSMARTDEV · SIMULASI OFFLINE</Text>}
      <Spinner
        visible={isSubmitting}
        textContent={screen === 'login' ? '' : screen === 'pin' ? 'Memverifikasi PIN demo...' : screen === 'summary' ? 'Memproses pengajuan demo...' : screen === 'otp' ? 'Memverifikasi kode demo...' : screen === 'privy' ? 'Memproses tanda tangan demo...' : screen === 'account' ? '' : ''}
        color={PRIMARY}
        overlayColor="rgba(20, 28, 44, 0.58)"
        textStyle={styles.submitSpinnerText}
        animation="fade"
      />
      <Modal
        visible={!!pendingUpload}
        animationType="slide"
        onRequestClose={() => setPendingUpload(null)}
        statusBarTranslucent
      >
        <SafeAreaView style={styles.uploadReviewScreen}>
          <View style={styles.uploadReviewHeader}>
            <View>
              <Text style={styles.uploadReviewTitle}>{pendingUpload?.label}</Text>
              <Text style={styles.uploadReviewSubtitle}>Pratinjau file simulasi</Text>
            </View>
            <TouchableOpacity onPress={() => setPendingUpload(null)} accessibilityRole="button" accessibilityLabel="Tutup pratinjau">
              <Text style={styles.uploadClose}>×</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.uploadReviewPreview}>
            {activeUploadSample && (
              <Image source={activeUploadSample.source} style={styles.uploadReviewImage} resizeMode="contain" />
            )}
          </View>
          <View style={styles.uploadReviewInfo}>
            <Text style={styles.uploadReviewFileName}>{activeUploadSample?.name}</Text>
            <Text style={styles.uploadReviewNote}>Contoh lokal untuk demo. Tidak membuka kamera atau mengirim file.</Text>
          </View>
          <View style={styles.uploadReviewActions}>
            <TouchableOpacity style={styles.uploadReviewSecondaryButton} onPress={chooseAnotherUploadSample} accessibilityRole="button">
              <Text style={styles.uploadReviewSecondaryText}>{activeUploadSample?.kind === 'document' ? 'PILIH FILE LAIN' : 'AMBIL ULANG'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadReviewPrimaryButton} onPress={confirmUpload} accessibilityRole="button">
              <Text style={styles.uploadReviewPrimaryText}>{activeUploadSample?.kind === 'document' ? 'GUNAKAN FILE' : 'GUNAKAN FOTO'}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f7f9' },
  splashSafe: { backgroundColor: '#fff' },
  splashScrollContent: { flexGrow: 1 },
  splashContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  splashBrand: { color: PRIMARY, fontSize: 28, fontWeight: '800', letterSpacing: 0.2, marginTop: 16 },
  splashTagline: { color: MUTED, fontSize: 14, marginTop: 7 },
  splashLoading: { flexDirection: 'row', alignItems: 'center', marginTop: 44 },
  splashLoadingText: { color: MUTED, fontSize: 12, marginLeft: 10 },
  splashFootnote: { color: '#969eaa', fontSize: 9, fontWeight: '700', letterSpacing: 1, marginTop: 42 },
  loginSafe: { backgroundColor: '#fff' },
  loginScrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 30, paddingTop: 12, paddingBottom: 20 },
  loginContent: { width: '100%', justifyContent: 'center' },
  loginLogoContainer: { alignItems: 'center', marginBottom: 10 },
  loginWordmark: { color: PRIMARY, fontSize: 24, fontWeight: '800', letterSpacing: 0.4, marginBottom: 18 },
  loginHeading: { color: '#25243a', fontSize: 23, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  loginSubheading: { color: '#777783', fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 24 },
  loginInput: { height: 50, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#b8b8bf', color: '#323232', fontSize: 15, paddingHorizontal: 10, marginBottom: 20 },
  authPinInput: { textAlign: 'center', letterSpacing: 10, fontSize: 22 },
  loginPasswordWrapper: { position: 'relative', marginBottom: 4 },
  loginPasswordInput: { paddingRight: 52, marginBottom: 20 },
  passwordVisibility: { position: 'absolute', top: 0, right: 0, width: 48, height: 50, alignItems: 'center', justifyContent: 'center' },
  loginError: { color: '#b42318', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  loginButton: { minHeight: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, paddingVertical: 15, borderRadius: 30, marginTop: 6 },
  loginButtonText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.6 },
  demoAccountCard: { marginTop: 24, paddingVertical: 15, paddingHorizontal: 18, borderWidth: 1, borderColor: '#d8e5f4', borderRadius: 16, backgroundColor: '#f5f9ff' },
  demoAccountTitle: { color: PRIMARY, fontSize: 11, fontWeight: '800', letterSpacing: 1, textAlign: 'center', marginBottom: 6 },
  demoAccountText: { color: '#666', fontSize: 13, lineHeight: 20, textAlign: 'center' },
  pinBackButton: { alignSelf: 'center', padding: 14, marginTop: 3 },
  pinBackText: { color: PRIMARY, fontSize: 13, fontWeight: '700' },
  header: { backgroundColor: '#fff', paddingHorizontal: 22, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#ececf0' },
  brand: { color: PRIMARY, letterSpacing: 0.5, fontSize: 12, fontWeight: '800' },
  headerTitle: { color: INK, fontWeight: '700', fontSize: 18, marginTop: 4 },
  demoPill: { backgroundColor: '#eef5ff', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10 },
  demoText: { color: PRIMARY, fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoutButton: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: '#d8e5f4', backgroundColor: '#fff' },
  logoutText: { color: PRIMARY, fontSize: 11, fontWeight: '700' },
  logoutGlyph: { color: PRIMARY, fontSize: 16, fontWeight: '800' },
  passwordVisibilityText: { color: '#666', fontSize: 20 },
  uploadFileType: { color: PRIMARY, fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  uploadClose: { color: INK, fontSize: 26, lineHeight: 28, paddingHorizontal: 6 },
  progressWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 12, gap: 10 },
  progressTrack: { height: 5, flex: 1, backgroundColor: '#e6e6eb', borderRadius: 5, overflow: 'hidden' },
  progressBar: { height: 5, backgroundColor: PRIMARY, borderRadius: 5 },
  progressText: { color: MUTED, fontSize: 11, fontWeight: '600' },
  content: { padding: 22, paddingBottom: 26 },
  heroTitle: { color: INK, fontSize: 25, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  body: { color: MUTED, fontSize: 14, lineHeight: 21, marginBottom: 18 },
  label: { color: INK, fontSize: 14, fontWeight: '700', marginBottom: 8, marginTop: 8 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#d8d9df', borderRadius: 10, paddingHorizontal: 14, color: INK, backgroundColor: '#fff', fontSize: 15 },
  pinInput: { height: 60, textAlign: 'center', fontSize: 24, letterSpacing: 10, marginTop: 8 },
  hint: { color: MUTED, fontSize: 12, marginTop: 5 },
  action: { minHeight: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, borderRadius: 12, paddingHorizontal: 18, flex: 1 },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 0.4 },
  secondaryAction: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d9d9df' },
  secondaryText: { color: INK },
  disabled: { opacity: 0.45 },
  footer: { backgroundColor: '#fff', flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingVertical: 14, borderTopWidth: 1, borderColor: '#eeeef1' },
  footerNote: { textAlign: 'center', color: '#a1a1aa', backgroundColor: '#fff', paddingBottom: 8, fontSize: 9, letterSpacing: 1.2 },
  submitSpinnerText: { color: '#fff', fontSize: 14, fontWeight: '700', marginTop: 12 },
  flowCard: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#e8e8ed' },
  cardEyebrow: { color: PRIMARY, fontSize: 10, letterSpacing: 1.2, fontWeight: '800' },
  cardTitle: { color: INK, fontSize: 20, fontWeight: '800', marginTop: 6 },
  cardLink: { color: PRIMARY, fontWeight: '700', marginTop: 4 },
  productCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e2e7', borderRadius: 12, padding: 16, marginBottom: 12 },
  productSelected: { borderColor: PRIMARY, backgroundColor: '#f5f9ff' },
  productName: { color: INK, fontWeight: '700', fontSize: 15 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#aaa', marginRight: 12 },
  radioSelected: { borderColor: PRIMARY, borderWidth: 6 },
  arrow: { color: PRIMARY, fontSize: 24, marginLeft: 12 },
  productHero: { backgroundColor: 'rgba(20, 86, 160, 0.82)', borderRadius: 16, padding: 22, marginBottom: 22 },
  productHeroSmall: { color: '#dce9fa', fontSize: 10, letterSpacing: 1.4, fontWeight: '700' },
  productHeroTitle: { color: '#fff', fontWeight: '800', fontSize: 22, marginTop: 8 },
  sectionTitle: { color: INK, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  notice: { backgroundColor: '#fff5df', borderRadius: 10, padding: 13, marginVertical: 8 },
  noticeText: { color: '#725317', fontSize: 12, lineHeight: 18 },
  fieldBlock: { marginBottom: 16 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { borderColor: '#d8d9df', borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 20, backgroundColor: '#fff' },
  selectedOption: { borderColor: PRIMARY, backgroundColor: '#edf4ff' },
  optionText: { color: INK, fontSize: 12 },
  selectedOptionText: { color: PRIMARY, fontWeight: '700' },
  uploadCard: { minHeight: 92, borderWidth: 1, borderColor: '#d8d9df', borderRadius: 12, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 10 },
  uploadThumbnail: { width: 68, height: 72, borderRadius: 8, backgroundColor: '#f2f4f7' },
  uploadFileIcon: { width: 68, height: 72, borderRadius: 8, backgroundColor: '#eef5ff', alignItems: 'center', justifyContent: 'center' },
  uploadDetails: { flex: 1, minWidth: 0, marginHorizontal: 11, justifyContent: 'center' },
  uploadFileTitle: { color: INK, fontSize: 12, fontWeight: '700' },
  uploadFileMeta: { color: MUTED, fontSize: 10, lineHeight: 15, marginTop: 4 },
  uploadRemove: { color: '#b42318', fontSize: 10, fontWeight: '700', marginTop: 5 },
  uploadButton: { minWidth: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 10 },
  uploadButtonText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  uploadReviewScreen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 14 },
  uploadReviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  uploadReviewTitle: { color: INK, fontSize: 18, fontWeight: '800' },
  uploadReviewSubtitle: { color: MUTED, fontSize: 12, marginTop: 4 },
  uploadReviewPreview: { flex: 1, minHeight: 220, backgroundColor: '#f4f6f9', borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 14 },
  uploadReviewImage: { width: '100%', height: '100%' },
  uploadReviewInfo: { paddingVertical: 16 },
  uploadReviewFileName: { color: INK, fontSize: 13, fontWeight: '700', marginBottom: 5 },
  uploadReviewNote: { color: MUTED, fontSize: 11, lineHeight: 16 },
  uploadReviewActions: { flexDirection: 'row', gap: 10 },
  uploadReviewSecondaryButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: '#f5f9ff', borderWidth: 1, borderColor: PRIMARY, borderRadius: 12 },
  uploadReviewSecondaryText: { color: PRIMARY, fontSize: 10, fontWeight: '800', letterSpacing: 0.2 },
  uploadReviewPrimaryButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: PRIMARY, borderRadius: 12 },
  uploadReviewPrimaryText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.2 },
  summaryTop: { backgroundColor: '#fff', borderRadius: 14, padding: 17, marginBottom: 15, borderWidth: 1, borderColor: '#e8e8ed' },
  summaryRef: { color: MUTED, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  summaryRefValue: { color: PRIMARY, fontSize: 20, fontWeight: '800', marginVertical: 6 },
  summarySection: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: 1, borderColor: '#f0f0f3', gap: 8 },
  summaryLabel: { color: MUTED, fontSize: 12, flex: 1 },
  summaryValue: { color: INK, fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  editLink: { color: PRIMARY, fontWeight: '700', marginTop: 10, textAlign: 'right' },
  statusIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#edf8f1', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20, marginBottom: 12 },
  statusIconText: { color: '#24834a', fontSize: 32, fontWeight: '800' },
  documentCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e7e7ed', borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  documentIcon: { color: PRIMARY, fontSize: 25 },
});
