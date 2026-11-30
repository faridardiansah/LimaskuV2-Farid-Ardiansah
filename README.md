<div align="center">

<img src="assets/logo.png" alt="Logo LimasKu" width="128" />

# LimasKu

**Media belajar interaktif bangun ruang limas** untuk siswa SMP kelas IX, lengkap dengan Tutor AI.

[![Deploy](https://github.com/faridardiansah/LimaskuV2-Farid-Ardiansah/actions/workflows/deploy.yml/badge.svg)](https://github.com/faridardiansah/LimaskuV2-Farid-Ardiansah/actions/workflows/deploy.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo%20SDK-58-4630EB?logo=expo&logoColor=white)
![Platform](https://img.shields.io/badge/platform-web%20%7C%20android%20%7C%20ios-4F46E5)

### [▶ Buka aplikasi (klik di sini)](https://faridardiansah.github.io/LimaskuV2-Farid-Ardiansah/)

</div>

---

## Fitur

| | |
|---|---|
| **Beranda** | Ringkasan progres belajar dan jalan pintas ke semua fitur |
| **Materi** | Peta belajar berurutan, dengan ilustrasi limas (tinggi limas dan tinggi sisi tegak diberi warna berbeda) |
| **Latihan** | Soal latihan dengan pembahasan |
| **Tantangan** | Permainan soal cepat dengan skor terbaik tersimpan |
| **Tanya AI** | Tutor AI (Groq, `openai/gpt-oss-120b`) yang menjelaskan langkah demi langkah |
| **Pengembang** | Profil pengembang media |

Mode terang dan gelap tersedia, dan progres belajar tersimpan otomatis di perangkat.

## Cara memakai

**Paling mudah:** klik tombol **Buka aplikasi** di atas. Tidak perlu instal apa pun, langsung jalan di browser HP maupun laptop.

## Menjalankan di komputer sendiri (macOS / VS Code)

Butuh [Node.js](https://nodejs.org) 22.13 atau lebih baru.

```bash
npm install
npm run setup
npx expo start -c --web
```

Browser akan terbuka di http://localhost:8081. Tekan `Ctrl + C` untuk berhenti.

### Konfigurasi AI

Salin `.env.example` menjadi `.env`, lalu isi:

```
EXPO_PUBLIC_GROQ_API_KEY=gsk_...
EXPO_PUBLIC_GROQ_MODEL=openai/gpt-oss-120b
```

Dapatkan key gratis di [console.groq.com](https://console.groq.com/keys). Setelah mengubah `.env`, jalankan ulang dengan `npx expo start -c --web`.
`npm run setup` akan menguji apakah key valid dan model tersedia.

## Publikasi ke GitHub Pages (sekali setup, setelah itu otomatis)

Setiap kali kamu `git push` ke branch `main`, GitHub otomatis membangun dan memperbarui situs. Langkah awalnya:

1. **Upload project ke GitHub** (jangan sertakan `.env`, sudah diabaikan oleh `.gitignore`).
2. Buka repo → **Settings → Pages** → pada **Source** pilih **GitHub Actions**.
3. Buka **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `GROQ_API_KEY`
   - Secret: key Groq kamu (`gsk_...`)
4. Buka tab **Actions**, tunggu workflow **Deploy ke GitHub Pages** selesai (hijau, sekitar 2–4 menit). Kalau belum jalan, klik **Run workflow**.
5. Alamat situs: `https://faridardiansah.github.io/LimaskuV2-Farid-Ardiansah/`

Link di bagian atas README sudah memakai repo `faridardiansah/LimaskuV2-Farid-Ardiansah`.

> **Peringatan keamanan:** karena aplikasi ini berjalan sepenuhnya di browser, API key Groq ikut tertanam di file situs dan bisa dilihat siapa pun yang membukanya. Pakai key khusus untuk aplikasi ini (bukan key utama), pantau pemakaiannya di dashboard Groq, dan ganti jika disalahgunakan. Untuk penggunaan luas, pindahkan pemanggilan Groq ke server kecil (proxy).

## Membuat APK (Android)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Setelah build selesai, EAS memberi tautan unduhan file `.apk`. Profil `preview` sudah diatur menghasilkan APK di `eas.json`. Simpan key Groq untuk build lewat `eas secret:create` atau isi `.env` di komputermu sebelum build.

## Struktur

```
App.js                  navigasi, tema terang/gelap, progres
index.js                titik masuk aplikasi
app.json                nama, ikon, konfigurasi Expo
app.config.js           menambah baseUrl khusus GitHub Pages
assets/                 logo, ikon aplikasi, favicon
src/data/content.js     materi, contoh soal, latihan (mudah ditambah)
src/components/         PyramidDiagram (SVG), Markdown, UI dasar
src/screens/            Home, Learn, Lesson, Practice, Challenge, Chat, Developer
src/services/groq.js    integrasi Groq + prompt sistem Tutor Limas
scripts/setup.js        pengecekan lingkungan dan API key
.github/workflows/      deploy otomatis ke GitHub Pages
```

## Masalah umum

- **Layar putih di situs GitHub Pages:** pastikan **Settings → Pages → Source** sudah **GitHub Actions**, dan workflow di tab **Actions** berhasil (hijau).
- **Chat bilang "API key tidak valid":** periksa `.env` (lokal) atau secret `GROQ_API_KEY` (GitHub), lalu jalankan ulang atau deploy ulang.
- **Port 8081 terpakai:** Expo menawarkan port lain, tekan `y`.
- **Tampilan tidak berubah di lokal:** tekan `Ctrl + C`, jalankan lagi dengan `-c`.
- **`Unable to resolve "expo-font"`:** jalankan `npx expo install --fix`.

## Pengembang

**Farid Ardiansah** · NIM 2225250125 · Kelas 3E
Pendidikan Matematika, FKIP, Universitas Sultan Ageng Tirtayasa

Profil lengkap ada di menu **Pengembang** di dalam aplikasi.
