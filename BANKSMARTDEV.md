# BankDevSmart

Aplikasi React Native ini menggunakan backend Laravel di Reverhost melalui HTTPS untuk login, pengajuan CC Only atau CC Bundling, penyimpanan dokumen, dan pengiriman tautan konfirmasi nasabah.

## Menjalankan Android

```powershell
npm install
npm start
```

Di terminal lain jalankan:

```powershell
npm run android
```

## Akun uji

Masuk dengan email `demo@bankdevsmart.example`. Minta sandi akun uji kepada pengelola proyek dan gunakan data dummy saat mengajukan.

Kode OTP simulasi adalah `123456`. SMS tidak dikirim. Emulator Android memakai berkas contoh. Di HP fisik, foto KTP dan selfie bisa diambil dengan kamera atau dipilih dari perangkat, dan dokumen penghasilan diunggah sebagai PDF.

Titik masuk aplikasi ada di `index.js`. Layar pengajuan ada di `app/views/BankSmartDev.js`.
