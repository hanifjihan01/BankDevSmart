import React, { useEffect, useRef, useState } from 'react';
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
  KeyboardAvoidingView,
  Image,
  Linking,
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import { errorCodes, isErrorWithCode, pick } from '@react-native-documents/picker';
import { launchCamera } from 'react-native-image-picker';
import { applicationPayload, bankApi, confirmationPageUrl, usesSampleDocuments } from '../services/bankApi';
import UploadPreview from './UploadPreview';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

const PRIMARY = '#1456A0';
const INK = '#25243a';
const MUTED = '#777783';
const FIELD_DEPENDENCIES = {
  'npwp.Nomor NPWP': 'npwp.Memiliki NPWP?',
  'workPrevious.Nama perusahaan sebelumnya': 'workPrevious.Pernah bekerja sebelumnya?',
  'workPrevious.Jabatan sebelumnya': 'workPrevious.Pernah bekerja sebelumnya?',
  'additionalCard.Nama pemegang kartu tambahan': 'additionalCard.Ajukan kartu tambahan?',
  'additionalCard.Hubungan dengan pemegang kartu': 'additionalCard.Ajukan kartu tambahan?',
  'payment.Sumber rekening': 'payment.Aktifkan pembayaran otomatis?',
};

function isFieldDisabled(key, values) {
  return values[FIELD_DEPENDENCIES[key]] === 'Tidak';
}

const SAMPLE_DOCUMENTS = {
  'Foto KTP': { name: 'ktp-contoh.png', kind: 'image', source: require('../assets/images/valid-guideline-ktp.png') },
  'Foto selfie': { name: 'selfie-contoh.png', kind: 'image', source: require('../assets/images/dukcapil_correct_selfie.png') },
  'Dokumen penghasilan': { name: 'penghasilan-contoh.pdf', kind: 'document', source: require('../assets/images/penghasilan-contoh-preview.png') },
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

function formatBirthDate(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

function isValidBirthDate(value) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;
  const [day, month, year] = value.split('/').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date < today;
}

function validateFormField(stage, [label, type], values) {
  const key = `${stage.id}.${label}`;
  if (stage.optional || isFieldDisabled(key, values)) return '';

  const value = values[key];
  if (type === 'upload' ? !value : !value?.trim()) return '*Wajib diisi';
  if (key === 'personal.NIK' && !/^\d{16}$/.test(value)) return 'Must be 16 digits';
  if (type === 'date' && !isValidBirthDate(value)) return 'Masukkan tanggal yang valid sebelum hari ini (DD/MM/YYYY).';
  return '';
}

function ActionButton({ title, onPress, disabled = false }) {
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.action, disabled && styles.disabled]}>
      <Text style={styles.actionText}>{title}</Text>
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
  const passwordInput = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flow, setFlow] = useState('only');
  const [step, setStep] = useState(-1);
  const [values, setValues] = useState({});
  const [showFormErrors, setShowFormErrors] = useState(false);
  const [summaryEditOriginal, setSummaryEditOriginal] = useState(null);
  const [uploadPreview, setUploadPreview] = useState(null);
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);
  const [token, setToken] = useState('');
  const [reference, setReference] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const submissionId = useRef('');
  const [otp, setOtp] = useState('');
  const [signed, setSigned] = useState(false);
  const stages = STAGES[flow];
  const isFinalSubmission = (screen === 'privy' && flow === 'only') || screen === 'account';
  const totalSteps = stages.length + (flow === 'bundling' ? 4 : 3);

  useEffect(() => {
    if (screen !== 'splash') return undefined;
    const timer = setTimeout(() => setScreen('login'), 1800);
    return () => clearTimeout(timer);
  }, [screen]);

  const advance = () => {
    if (screen === 'splash' || screen === 'login') { return; }
    if (screen === 'product') { setScreen('description'); return; }
    if (screen === 'description') { setStep(0); setScreen('form'); return; }
    if (screen === 'form') {
      if (summaryEditOriginal) {
        setSummaryEditOriginal(null);
        setScreen('summary');
      } else if (step + 1 < stages.length) setStep(step + 1);
      else setScreen('summary');
      return;
    }
    if (screen === 'summary') { setScreen('otp'); return; }
    if (screen === 'otp') { setScreen('privy'); return; }
    if (screen === 'privy') { setSigned(true); setScreen(flow === 'bundling' ? 'account' : 'done'); return; }
    if (screen === 'account') { setScreen('done'); }
  };

  const startFlow = selectedFlow => {
    setFlow(selectedFlow);
    setValues({
      'npwp.Memiliki NPWP?': 'Ya',
      'workPrevious.Pernah bekerja sebelumnya?': 'Ya',
      'additionalCard.Ajukan kartu tambahan?': 'Ya',
      'payment.Aktifkan pembayaran otomatis?': 'Ya',
      'facility.Tertarik fasilitas perlindungan?': 'Ya',
    });
    setSummaryEditOriginal(null);
    setOtp('');
    setSigned(false);
    setReference('');
    setConfirmation(null);
    setStep(-1);
    setProduct(products[0] ?? null);
    // This identifier only deduplicates retries. API access requires authentication.
    submissionId.current = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
      const digit = Math.floor(Math.random() * 16);
      return (char === 'x' ? digit : (digit & 3) | 8).toString(16);
    });
    setScreen('product');
  };

  const editSummarySection = index => {
    setShowFormErrors(false);
    setSummaryEditOriginal(values);
    setStep(index);
    setScreen('form');
  };

  const next = async (selectedFlow = 'only') => {
    if (isSubmitting) return;
    if (screen === 'product' && !product) return;
    if (screen === 'form' && currentStage.fields.some(field => validateFormField(currentStage, field, values))) {
      setShowFormErrors(true);
      return;
    }
    if (screen === 'otp' && otp !== '123456') {
      Alert.alert('Kode simulasi salah', 'Masukkan 123456 untuk melanjutkan.');
      return;
    }
    Keyboard.dismiss();
    setShowFormErrors(false);
    setIsSubmitting(true);
    try {
      if (isFinalSubmission) {
        const body = applicationPayload({ submissionId: submissionId.current, product, flow, stages, values });
        const result = await bankApi('/applications', { token, body, method: 'POST' });
        setReference(result.reference);
        setConfirmation(result);
      } else {
        await new Promise(resolve => setTimeout(resolve, 400));
      }
      if (screen === 'home') startFlow(selectedFlow);
      else advance();
    } catch (error) {
      if (error.fields?.['form.personal.NIK']) {
        Alert.alert('NIK tidak valid', 'Masukkan NIK yang terdiri dari 16 digit.', [
          { text: 'Perbaiki NIK', onPress: () => editSummarySection(stages.findIndex(stage => stage.id === 'personal')) },
        ]);
      } else {
        Alert.alert('Pengajuan belum tersimpan', error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const retryConfirmationEmail = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await bankApi('/applications/' + reference + '/confirmation-email', { token, method: 'POST' });
      setConfirmation(result);
      if (result.email_status === 'pending') {
        Alert.alert('Email belum terkirim', 'Coba kirim ulang beberapa saat lagi.');
      }
    } catch (error) {
      Alert.alert('Email belum terkirim', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => {
    if (isSubmitting) return;
    setShowFormErrors(false);
    if (screen === 'product') setScreen('home');
    else if (screen === 'description') setScreen('product');
    else if (screen === 'form' && summaryEditOriginal) {
      setValues(summaryEditOriginal);
      setSummaryEditOriginal(null);
      setScreen('summary');
    }
    else if (screen === 'form' && step > 0) setStep(step - 1);
    else if (screen === 'form') setScreen('description');
    else if (screen === 'summary') { setStep(stages.length - 1); setScreen('form'); }
    else if (screen === 'otp') setScreen('summary');
    else if (screen === 'privy') setScreen('otp');
    else if (screen === 'account') setScreen('privy');
    else if (screen === 'done') setScreen(flow === 'bundling' ? 'account' : 'privy');
  };

  const submitLogin = async () => {
    if (isSubmitting) return;
    Keyboard.dismiss();
    setLoginError('');
    setIsSubmitting(true);
    try {
      const session = await bankApi('/login', { method: 'POST', body: { email: username.trim(), password } });
      const catalog = await bankApi('/products', { token: session.token });
      setToken(session.token);
      setProducts(catalog);
      setPassword('');
      setScreen('home');
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Keluar dari akun?', 'Kamu akan kembali ke halaman login. Isian yang belum dikirim akan dikosongkan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          try {
            await bankApi('/logout', { token, method: 'POST' });
          } catch (error) {
            if (error.status !== 401) { Alert.alert('Gagal keluar', error.message); return; }
          }
          Keyboard.dismiss();
          setUsername('');
          setPassword('');
          setOtp('');
          setLoginError('');
          setSigned(false);
          setStep(-1);
          setFlow('only');
          setProduct(null);
          setValues({});
          setToken('');
          setProducts([]);
          setReference('');
          setIsSubmitting(false);
          setScreen('login');
        },
      },
    ]);
  };

  const setField = (stageId, label, value) => {
    const key = `${stageId}.${label}`;
    setValues(current => {
      if (isFieldDisabled(key, current)) return current;
      const updated = { ...current, [key]: value };
      if (value === 'Tidak') {
        for (const [field, choice] of Object.entries(FIELD_DEPENDENCIES)) {
          if (choice === key) updated[field] = '';
        }
      }
      return updated;
    });
  };
  const capturePhoto = async (stageId, label) => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        cameraType: label === 'Foto selfie' ? 'front' : 'back',
        maxWidth: 2400,
        maxHeight: 2400,
        quality: 0.9,
        saveToPhotos: false,
      });
      if (result.didCancel) return;
      const photo = result.assets?.[0];
      if (result.errorCode || !photo?.uri) {
        Alert.alert('Kamera tidak dapat dibuka', 'Coba lagi atau pilih foto dari galeri.');
        return;
      }
      const type = photo.type || 'image/jpeg';
      if (!['image/jpeg', 'image/png'].includes(type) || (photo.fileSize ?? 0) > 10 * 1024 * 1024) {
        Alert.alert('Foto tidak dapat digunakan', 'Gunakan foto JPG atau PNG maksimal 10 MB.');
        return;
      }
      const name = photo.fileName || (type === 'image/png' ? 'foto.png' : 'foto.jpg');
      setUploadPreview({ stageId, label, file: { uri: photo.uri, name, type, size: photo.fileSize, kind: 'image' } });
    } catch {
      Alert.alert('Kamera tidak dapat dibuka', 'Coba lagi atau pilih foto dari galeri.');
    }
  };
  const pickUpload = async (stageId, label) => {
    const isDocument = label === 'Dokumen penghasilan';
    const allowedTypes = isDocument ? ['application/pdf'] : ['image/jpeg', 'image/png'];
    try {
      const [file] = await pick({ mode: 'import', type: allowedTypes });
      if (file.error || file.hasRequestedType === false || (file.size ?? 0) > 10 * 1024 * 1024) {
        Alert.alert('File tidak dapat digunakan', isDocument ? 'Pilih PDF maksimal 10 MB.' : 'Pilih JPG atau PNG maksimal 10 MB.');
        return;
      }
      const type = file.type || (isDocument ? 'application/pdf' : /\.png$/i.test(file.name ?? '') ? 'image/png' : 'image/jpeg');
      const name = file.name || (isDocument ? 'dokumen.pdf' : type === 'image/png' ? 'foto.png' : 'foto.jpg');
      setUploadPreview({ stageId, label, file: { uri: file.uri, name, type, size: file.size, kind: isDocument ? 'document' : 'image' } });
    } catch (error) {
      if (isErrorWithCode(error) && [errorCodes.OPERATION_CANCELED, errorCodes.IN_PROGRESS].includes(error.code)) return;
      Alert.alert('Gagal membuka file', 'Coba pilih file lain dari perangkat.');
    }
  };
  const handleUpload = (stageId, label, takePhoto = false) => {
    if (usesSampleDocuments) {
      setUploadPreview({ stageId, label, file: SAMPLE_DOCUMENTS[label] });
      return;
    }
    return takePhoto ? capturePhoto(stageId, label) : pickUpload(stageId, label);
  };
  const formatFileSize = size => {
    if (!size) return '';
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(size / 1024))} KB`;
  };
  const currentStage = stages[Math.max(step, 0)];

  const renderField = (stage, [label, type, options]) => {
    const key = `${stage.id}.${label}`;
    const isNik = key === 'personal.NIK';
    const isDisabled = isFieldDisabled(key, values);
    const error = (showFormErrors || (isNik && values[key]))
      ? validateFormField(stage, [label, type], values)
      : '';
    const errorText = error ? (
      <Text style={[styles.hint, styles.fieldError, type !== 'choice' && type !== 'upload' && styles.inputErrorInset]} accessibilityLiveRegion="polite">{error}</Text>
    ) : null;
    if (type === 'choice') return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.options}>
          {options.map(option => (
            <TouchableOpacity
              key={option}
              onPress={() => setField(stage.id, label, option)}
              disabled={isDisabled}
              accessibilityRole="radio"
              accessibilityState={{ checked: values[key] === option, disabled: isDisabled }}
              style={[styles.option, values[key] === option && styles.selectedOption, isDisabled && styles.disabled]}
            >
              <Text style={[styles.optionText, values[key] === option && styles.selectedOptionText]}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {errorText}
      </View>
    );
    if (type === 'upload') return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.uploadCard}>
          {values[key]?.kind === 'image' ? (
            <Image source={values[key].source ?? { uri: values[key].uri }} style={styles.uploadThumbnail} resizeMode="cover" />
          ) : (
            <View style={styles.uploadFileIcon}>
              <Text style={styles.uploadFileType}>{label === 'Dokumen penghasilan' ? 'PDF' : 'JPG'}</Text>
            </View>
          )}
          <View style={styles.uploadDetails}>
            <Text style={styles.uploadFileTitle} numberOfLines={1}>
              {values[key]?.name || (label.toLowerCase().includes('foto') ? 'Belum ada foto' : 'Belum ada dokumen')}
            </Text>
            <Text style={styles.uploadFileMeta} numberOfLines={1}>
              {values[key] ? `${values[key].kind === 'image' ? 'Foto' : 'PDF'}${formatFileSize(values[key].size) ? ` · ${formatFileSize(values[key].size)}` : ''}` : label.toLowerCase().includes('foto') ? 'JPG atau PNG' : 'Pilih dokumen PDF'}
            </Text>
            {values[key] && (
              <>
                <TouchableOpacity onPress={() => setUploadPreview({ stageId: stage.id, label, file: values[key], reviewOnly: true })} accessibilityRole="button">
                  <Text style={styles.uploadView}>Lihat pratinjau</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setField(stage.id, label, null)} accessibilityRole="button">
                  <Text style={styles.uploadRemove}>Hapus file</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          <View style={styles.uploadActions}>
            {label !== 'Dokumen penghasilan' && (
              <TouchableOpacity
                onPress={() => handleUpload(stage.id, label, true)}
                style={styles.uploadButton}
                accessibilityRole="button"
                accessibilityLabel={`Ambil ${label.toLowerCase()}`}
              >
                <Text style={styles.uploadButtonText}>AMBIL FOTO</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => handleUpload(stage.id, label)}
              style={[styles.uploadButton, styles.uploadButtonOutline]}
              accessibilityRole="button"
              accessibilityLabel={`Upload ${label.toLowerCase()}`}
            >
              <Text style={[styles.uploadButtonText, styles.uploadButtonOutlineText]}>UPLOAD</Text>
            </TouchableOpacity>
          </View>
        </View>
        {errorText}
      </View>
    );
    return (
      <View key={key} style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          value={values[key] || ''}
          onChangeText={value => setField(stage.id, label, type === 'date' ? formatBirthDate(value) : isNik ? value.replace(/\D/g, '').slice(0, 16) : value)}
          editable={!isDisabled}
          accessibilityState={{ disabled: isDisabled }}
          keyboardType={type === 'date' || isNik ? 'number-pad' : type === 'email' ? 'email-address' : type === 'number' || type === 'phone' ? 'phone-pad' : 'default'}
          maxLength={isNik ? 16 : undefined}
          placeholder={isDisabled ? '' : type === 'date' ? 'DD/MM/YYYY' : `Masukkan ${label.toLowerCase()}`}
          placeholderTextColor="#999"
          style={[styles.input, isDisabled && styles.disabledInput]}
        />
        {errorText}
      </View>
    );
  };

  const pageTitle = screen === 'splash' ? 'BankSmartDev' : screen === 'login' ? 'Login' : screen === 'home' ? 'BankSmartDev' : screen === 'product' ? 'Pilih Kartu Kredit' : screen === 'description' ? 'Informasi Produk' : screen === 'form' ? currentStage.title : screen === 'summary' ? 'Ringkasan Pengajuan' : screen === 'otp' ? 'Verifikasi OTP' : screen === 'privy' ? 'Tanda Tangan Digital' : screen === 'account' ? 'Pembukaan Rekening' : 'Pengajuan Selesai';
  const stepNumber = screen === 'form' ? step + 1 : screen === 'summary' ? stages.length + 1 : screen === 'otp' ? stages.length + 2 : screen === 'privy' ? stages.length + 3 : screen === 'account' ? stages.length + 4 : 0;
  const progress = stepNumber / totalSteps * 100;

  const showHeader = screen !== 'splash' && screen !== 'login';
  const isApplicationStep = showHeader && screen !== 'home' && screen !== 'done';

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.keyboardArea}>
    <SafeAreaView style={[styles.safe, screen === 'splash' && styles.splashSafe, (screen === 'login') && styles.loginSafe]}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      {showHeader && <View style={[styles.header, isApplicationStep && styles.applicationHeader]}>
        {isApplicationStep && (
          <TouchableOpacity onPress={goBack} style={styles.headerBack} accessibilityRole="button" accessibilityLabel="Kembali">
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path d="M19 12H5m7-7-7 7 7 7" fill="none" stroke={PRIMARY} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </TouchableOpacity>
        )}
        <View style={styles.headerHeading}>
          {!isApplicationStep && <Text style={styles.brand}>BankSmartDev</Text>}
          <Text style={styles.headerTitle}>{pageTitle}</Text>
        </View>
        <View style={styles.headerActions}>
          <View style={styles.demoPill}><Text style={styles.demoText}>DEMO</Text></View>
          {screen === 'home' && (
            <TouchableOpacity onPress={confirmLogout} style={styles.logoutButton} accessibilityRole="button" accessibilityLabel="Keluar dari akun">
              <Text style={styles.logoutGlyph}>↪</Text>
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>}
      {isApplicationStep && <View style={styles.progressWrap}><View style={styles.progressTrack}><View style={[styles.progressBar, { width: `${progress}%` }]} /></View><Text style={styles.progressText}>{stepNumber} / {totalSteps}</Text></View>}

      <ScrollView style={styles.keyboardArea} contentContainerStyle={screen === 'splash' ? styles.splashScrollContent : screen === 'login' ? styles.loginScrollContent : styles.content} keyboardShouldPersistTaps="handled">
        {screen === 'splash' && <View style={styles.splashContent}>
          <BankSmartDevLogo size={116} />
          <Text style={styles.splashBrand}>BankSmartDev</Text>
          <Text style={styles.splashTagline}>Smart banking, built for everyone</Text>
          <View style={styles.splashLoading}>
            <ActivityIndicator size="small" color={PRIMARY} />
            <Text style={styles.splashLoadingText}></Text>
          </View>
          <Text style={styles.splashFootnote}>PENGAJUAN KARTU KREDIT</Text>
        </View>}
        {screen === 'login' && (
          <View style={styles.loginContent}>
            <View style={styles.loginLogoContainer}>
              <BankSmartDevLogo size={100} />
              <Text style={styles.loginWordmark}>BankSmartDev</Text>
            </View>
            <Text style={styles.loginHeading}>Masuk ke BankSmartDev</Text>
            <Text style={styles.loginSubheading}>Masuk dengan akun BankDevSmart.</Text>
            <TextInput
              style={styles.loginInput}
              placeholder="Email"
              keyboardType="email-address"
              placeholderTextColor="#323232"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              value={username}
              editable={!isSubmitting}
              onChangeText={value => { setUsername(value); setLoginError(''); }}
              onSubmitEditing={() => passwordInput.current?.focus()}
              accessibilityLabel="Email"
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
          </View>
        )}

        {screen === 'home' && <>
          <Text style={styles.heroTitle}>Selamat datang</Text><Text style={styles.body}>Pilih jenis pengajuan yang ingin diajukan.</Text>
          <TouchableOpacity onPress={() => next('only')} disabled={isSubmitting} style={styles.flowCard}><CreditCardArtwork count={1} /><Text style={styles.cardEyebrow}>KARTU KREDIT</Text><Text style={styles.cardTitle}>CC Only · 1 Kartu</Text><Text style={styles.body}>Pengajuan satu kartu kredit tanpa bundling rekening.</Text><Text style={styles.cardLink}>Mulai pengajuan →</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => next('bundling')} disabled={isSubmitting} style={styles.flowCard}><CreditCardArtwork count={2} /><Text style={styles.cardEyebrow}>KARTU + REKENING</Text><Text style={styles.cardTitle}>CC Bundling · 2 Kartu</Text><Text style={styles.body}>Pengajuan kartu kredit sekaligus pembukaan rekening.</Text><Text style={styles.cardLink}>Mulai pengajuan →</Text></TouchableOpacity>
        </>}

        {screen === 'product' && <>
          <Text style={styles.heroTitle}>Pilih produk</Text><Text style={styles.body}>Pilih kartu yang ingin diajukan.</Text>
          {products.map(item => <TouchableOpacity key={item.id} onPress={() => setProduct(item)} style={[styles.productCard, product?.id === item.id && styles.productSelected]}><View style={[styles.radio, product?.id === item.id && styles.radioSelected]} /><View style={{ flex: 1 }}><Text style={styles.productName}>{item.name}</Text><Text style={styles.hint}>Fitur dan manfaat kartu kredit</Text></View><Text style={styles.arrow}>›</Text></TouchableOpacity>)}
          {products.length === 0 && <Text style={styles.body}>Belum ada kartu yang tersedia.</Text>}
        </>}

        {screen === 'description' && <><View style={styles.productHero}><Text style={styles.productHeroSmall}>KARTU KREDIT PILIHAN</Text><CreditCardArtwork count={flow === 'only' ? 1 : 2} /><Text style={styles.productHeroTitle}>{product?.name}</Text></View><Text style={styles.sectionTitle}>Ringkasan produk</Text><Text style={styles.body}>Nikmati kemudahan transaksi dan pembayaran dengan layanan BankSmartDev. Lengkapi formulir untuk mengirim pengajuan.</Text><View style={styles.notice}><Text style={styles.noticeText}>Formulir dan dokumen dikirim saat pengajuan diselesaikan.</Text></View></>}

        {screen === 'form' && <><Text style={styles.body}>{currentStage.optional ? 'Bagian ini opsional, kamu bisa lanjut tanpa mengisi.' : 'Lengkapi informasi berikut untuk melanjutkan.'}</Text>{currentStage.fields.map(field => renderField(currentStage, field))}</>}

        {screen === 'summary' && <>
          <View style={styles.summaryTop}>
            <Text style={styles.summaryRef}>PRODUK PILIHAN</Text>
            <Text style={styles.body}>{product?.name} · {flow === 'only' ? 'CC Only' : 'CC Bundling'}</Text>
          </View>
          {stages.map((stage, index) => (
            <View key={stage.id} style={styles.summarySection}>
              <Text style={styles.sectionTitle}>{stage.id === 'documents' ? 'Dokumen Terlampir' : stage.title}</Text>
              {stage.fields.map(([label, type]) => {
                const value = values[`${stage.id}.${label}`];
                return type === 'upload' ? (
                  <View key={label} style={[styles.summaryRow, styles.summaryAttachment]}>
                    <View style={styles.uploadDetails}>
                      <Text style={styles.uploadFileTitle}>{label}</Text>
                      <Text style={styles.uploadFileMeta}>{value?.name || 'Belum dipilih'}</Text>
                    </View>
                    {!!value && (
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={`Lihat pratinjau ${label}`}
                        onPress={() => setUploadPreview({ stageId: stage.id, label, file: value, reviewOnly: true })}
                      >
                        <Text style={styles.editLink}>Pratinjau</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ) : (
                  <View key={label} style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>{label}</Text>
                    <Text style={styles.summaryValue}>{value || '—'}</Text>
                  </View>
                );
              })}
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={stage.id === 'documents' ? 'Ubah dokumen terlampir' : `Ubah ${stage.title}`}
                onPress={() => editSummarySection(index)}
              >
                <Text style={styles.editLink}>{stage.id === 'documents' ? 'Ubah Dokumen' : 'Ubah'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>}

        {screen === 'otp' && <><Text style={styles.heroTitle}>Verifikasi nomor handphone</Text><Text style={styles.body}>Gunakan kode simulasi 123456. SMS tidak dikirim.</Text><Text style={styles.label}>Kode OTP</Text><TextInput value={otp} onChangeText={text => setOtp(text.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" secureTextEntry maxLength={6} style={[styles.input, styles.pinInput]} placeholder="6 digit" placeholderTextColor="#aaa" /></>}

        {screen === 'privy' && <><View style={styles.statusIcon}><Text style={styles.statusIconText}>{signed ? '✓' : '✍'}</Text></View><Text style={styles.heroTitle}>Tanda tangan Privy</Text><Text style={styles.body}>Periksa dokumen pengajuan lalu lanjutkan simulasi tanda tangan digital.</Text><View style={styles.notice}><Text style={styles.noticeText}>Tahap tanda tangan ini adalah simulasi dan tidak terhubung ke Privy.</Text></View><TouchableOpacity style={styles.documentCard} onPress={() => setSigned(false)}><Text style={styles.documentIcon}>▤</Text><View><Text style={styles.productName}>Dokumen pengajuan kartu</Text><Text style={styles.hint}>Status: siap ditandatangani</Text></View></TouchableOpacity></>}

        {screen === 'account' && <><View style={styles.statusIcon}><Text style={styles.statusIconText}>✓</Text></View><Text style={styles.heroTitle}>Simulasi pembukaan rekening</Text><Text style={styles.body}>Tahap pembukaan rekening untuk simulasi bundling selesai.</Text><View style={styles.summaryTop}><Text style={styles.summaryRef}>JENIS REKENING</Text><Text style={styles.productName}>Rekening tabungan BankSmartDev</Text><Text style={styles.hint}>Rekening bank tidak dibuat pada tahap simulasi ini.</Text></View></>}

        {screen === 'done' && <>
          <View style={styles.statusIcon}><Text style={styles.statusIconText}>✓</Text></View>
          <Text style={styles.heroTitle}>Pengajuan tersimpan</Text>
          <View style={styles.summaryTop}>
            <Text style={styles.summaryRef}>NOMOR REFERENSI</Text>
            <Text style={styles.summaryRefValue}>{reference}</Text>
            {confirmation?.email_status === 'sent' && <Text style={styles.body}>Buka tautan konfirmasi yang dikirim ke {values['personal.Email']} untuk meninjau data dan dokumen.</Text>}
            {confirmation?.email_status === 'pending' && <>
              <Text style={styles.body}>Email konfirmasi belum terkirim.</Text>
              <ActionButton title="KIRIM ULANG EMAIL" onPress={retryConfirmationEmail} disabled={isSubmitting} />
            </>}
            {confirmation?.confirmation_path && <>
              <Text style={styles.body}>Tautan berikut tersedia untuk pengujian lokal.</Text>
              <ActionButton title="BUKA KONFIRMASI NASABAH" onPress={() => {
                const url = confirmation.confirmation_url || confirmationPageUrl(confirmation.confirmation_path);
                Linking.openURL(url).catch(() => Alert.alert('Tautan tidak dapat dibuka'));
              }} />
            </>}
          </View>
          <View style={styles.doneHomeButton}>
            <ActionButton title="KEMBALI KE BERANDA" onPress={() => { setScreen('home'); setValues({}); setStep(-1); setOtp(''); setSigned(false); }} />
          </View>
        </>}
      </ScrollView>

      {showHeader && screen !== 'done' && <View style={styles.footer}>
        <ActionButton title={screen === 'form' && summaryEditOriginal ? 'SIMPAN PERUBAHAN' : screen === 'summary' ? 'LANJUT KE VERIFIKASI' : screen === 'otp' ? 'VERIFIKASI' : screen === 'privy' ? 'TANDA TANGANI' : screen === 'account' ? 'KIRIM PENGAJUAN' : 'LANJUT'} onPress={() => next()} disabled={isSubmitting || (screen === 'otp' && otp.length !== 6) || (screen === 'product' && !product)} />
      </View>}
      {screen !== 'splash' && <Text style={styles.footerNote}>BANKSMARTDEV</Text>}
      <Spinner
        visible={isSubmitting}
        textContent={screen === 'login' ? 'Sedang masuk…' : isFinalSubmission ? 'Mengirim pengajuan…' : screen === 'done' ? 'Mengirim email…' : 'Memuat langkah berikutnya…'}
        color={PRIMARY}
        overlayColor="rgba(20, 28, 44, 0.58)"
        textStyle={styles.submitSpinnerText}
        animation="fade"
      />
      {uploadPreview && <UploadPreview
        preview={uploadPreview}
        onClose={() => setUploadPreview(null)}
        onUse={() => {
          setField(uploadPreview.stageId, uploadPreview.label, uploadPreview.file);
          setUploadPreview(null);
        }}
      />}
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardArea: { flex: 1, backgroundColor: '#fff' },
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
  loginPasswordWrapper: { position: 'relative', marginBottom: 4 },
  loginPasswordInput: { paddingRight: 52, marginBottom: 20 },
  passwordVisibility: { position: 'absolute', top: 0, right: 0, width: 48, height: 50, alignItems: 'center', justifyContent: 'center' },
  loginError: { color: '#b42318', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  loginButton: { minHeight: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, paddingVertical: 15, borderRadius: 30, marginTop: 6 },
  loginButtonText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.6 },
  header: { backgroundColor: '#fff', paddingHorizontal: 22, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#ececf0' },
  applicationHeader: { paddingTop: 25 },
  headerBack: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerHeading: { flex: 1 },
  brand: { color: PRIMARY, letterSpacing: 0.5, fontSize: 12, fontWeight: '800', marginBottom: 4 },
  headerTitle: { color: INK, fontWeight: '700', fontSize: 18 },
  demoPill: { backgroundColor: '#eef5ff', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10 },
  demoText: { color: PRIMARY, fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoutButton: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: '#d8e5f4', backgroundColor: '#fff' },
  logoutText: { color: PRIMARY, fontSize: 11, fontWeight: '700' },
  logoutGlyph: { color: PRIMARY, fontSize: 16, fontWeight: '800' },
  passwordVisibilityText: { color: '#666', fontSize: 20 },
  uploadFileType: { color: PRIMARY, fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  progressWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 12, gap: 10 },
  progressTrack: { height: 5, flex: 1, backgroundColor: '#e6e6eb', borderRadius: 5, overflow: 'hidden' },
  progressBar: { height: 5, backgroundColor: PRIMARY, borderRadius: 5 },
  progressText: { color: MUTED, fontSize: 11, fontWeight: '600' },
  content: { padding: 22, paddingBottom: 26 },
  heroTitle: { color: INK, fontSize: 25, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  body: { color: MUTED, fontSize: 14, lineHeight: 21, marginBottom: 18 },
  label: { color: INK, fontSize: 14, fontWeight: '700', marginBottom: 8, marginTop: 8 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#d8d9df', borderRadius: 10, paddingHorizontal: 14, color: INK, backgroundColor: '#fff', fontSize: 15 },
  disabledInput: { backgroundColor: '#eaecef' },
  pinInput: { height: 60, textAlign: 'center', fontSize: 24, letterSpacing: 10, marginTop: 8 },
  hint: { color: MUTED, fontSize: 12, marginTop: 5 },
  fieldError: { color: '#b42318', fontWeight: '700' },
  inputErrorInset: { marginLeft: 15 },
  action: { minHeight: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, borderRadius: 12, paddingHorizontal: 18, flex: 1 },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 0.4 },
  disabled: { opacity: 0.45 },
  footer: { backgroundColor: '#fff', flexDirection: 'row', paddingHorizontal: 18, paddingVertical: 14, borderTopWidth: 1, borderColor: '#eeeef1' },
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
  uploadActions: { gap: 6 },
  uploadButton: { minWidth: 82, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: PRIMARY, borderRadius: 8, paddingHorizontal: 8 },
  uploadButtonOutline: { backgroundColor: '#fff', borderWidth: 1, borderColor: PRIMARY },
  uploadButtonText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  uploadButtonOutlineText: { color: PRIMARY },
  uploadView: { color: PRIMARY, fontSize: 11, fontWeight: '700', marginTop: 3 },
  summaryTop: { backgroundColor: '#fff', borderRadius: 14, padding: 17, marginBottom: 15, borderWidth: 1, borderColor: '#e8e8ed' },
  doneHomeButton: { marginHorizontal: 18 },
  summaryRef: { color: MUTED, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  summaryRefValue: { color: PRIMARY, fontSize: 20, fontWeight: '800', marginVertical: 6 },
  summarySection: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: 1, borderColor: '#f0f0f3', gap: 8 },
  summaryAttachment: { alignItems: 'center' },
  summaryLabel: { color: MUTED, fontSize: 12, flex: 1 },
  summaryValue: { color: INK, fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  editLink: { color: PRIMARY, fontWeight: '700', marginTop: 10, textAlign: 'right' },
  statusIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#edf8f1', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20, marginBottom: 12 },
  statusIconText: { color: '#24834a', fontSize: 32, fontWeight: '800' },
  documentCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e7e7ed', borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  documentIcon: { color: PRIMARY, fontSize: 25 },
});
