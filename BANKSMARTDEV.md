# BankSmartDev Demo

Project ini dipangkas untuk alur demo offline BankSmartDev: splash, login dan PIN hardcode, simulasi CC Only/CC Bundling, unggah contoh lokal, serta alur selesai. Tidak ada koneksi backend.

## Menjalankan Android

```powershell
npm install
npm start
```

Di terminal lain jalankan:

```powershell
npm run android
```

- Username: `demo`
- Password: `123456`
- PIN: `123456`
- OTP demo: `123456`
- Gambar KTP, selfie, dan dokumen adalah contoh lokal yang digunakan oleh preview demo.

Entry aplikasi Android/iOS memakai `index.js`; layar demo ada di `app/views/BankSmartDev.js`.
