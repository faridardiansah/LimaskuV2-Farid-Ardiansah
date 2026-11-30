#!/usr/bin/env node
/* Setup LimasKu: cek Node, siapkan .env, sinkronkan versi paket Expo, tes API key Groq. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');
const examplePath = path.join(root, '.env.example');
const ok = (m) => console.log('  \x1b[32m✔\x1b[0m ' + m);
const warn = (m) => console.log('  \x1b[33m!\x1b[0m ' + m);

console.log('\n\x1b[1m🔺 LimasKu — setup\x1b[0m\n');

const major = Number(process.versions.node.split('.')[0]);
if (major < 22) {
  console.error('  ✖ Butuh Node.js 22.13 atau lebih baru (versi kamu: ' + process.versions.node + ')');
  process.exit(1);
}
ok('Node.js ' + process.versions.node);

if (!fs.existsSync(envPath)) {
  fs.copyFileSync(examplePath, envPath);
  warn('.env dibuat dari .env.example — isi EXPO_PUBLIC_GROQ_API_KEY lalu jalankan setup lagi.');
} else {
  ok('.env ditemukan');
}

// Sinkronkan versi paket dengan SDK Expo (aman dijalankan berulang).
console.log('\n  Memeriksa versi paket Expo…');
const r = spawnSync('npx', ['expo', 'install', '--fix'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (r.status === 0) ok('Versi paket sudah sesuai');
else warn('Pemeriksaan versi dilewati (mungkin tidak ada koneksi). Aplikasi tetap bisa dijalankan.');

// Tes API key Groq (hanya membaca daftar model, tidak memakai token).
const env = {};
fs.readFileSync(envPath, 'utf8')
  .split(/\r?\n/)
  .forEach((l) => {
    const i = l.indexOf('=');
    if (i > 0 && !l.trim().startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  });
const key = env.EXPO_PUBLIC_GROQ_API_KEY;
const model = env.EXPO_PUBLIC_GROQ_MODEL || 'openai/gpt-oss-120b';

(async () => {
  console.log('');
  if (!key || !key.startsWith('gsk_')) {
    warn('API key Groq belum diisi di .env (harus diawali "gsk_"). Fitur Tutor AI tidak akan aktif.');
  } else {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: 'Bearer ' + key },
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (res.status === 401) warn('API key Groq ditolak (401). Periksa kembali key di .env.');
      else if (!res.ok) warn('Groq membalas status ' + res.status + '. Coba lagi nanti.');
      else {
        const j = await res.json();
        const has = (j.data || []).some((m) => m.id === model);
        ok('API key Groq valid' + (has ? ', model ' + model + ' tersedia' : ' (model ' + model + ' tidak ada di daftar — cek nama model)'));
      }
    } catch (e) {
      warn('Tidak bisa menguji API key sekarang (' + (e.name === 'AbortError' ? 'timeout' : e.message) + ').');
    }
  }
  console.log('\n  Selesai. Jalankan: \x1b[1mnpx expo start -c --web\x1b[0m\n');
})();
