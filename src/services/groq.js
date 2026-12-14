faridardiansah
LimaskuV2-Farid-Ardiansah
Repository navigation
Code
Issues
Pull requests
Agents
Actions
Projects
Wiki
Security and quality
Insights
Settings
LimaskuV2-Farid-Ardiansah/src/services
/
groq.js
in
main

Edit

Preview
Indent mode

Spaces
Indent size

2
Line wrap mode

No wrap
Editing groq.js file contents
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34
35
36
import { Platform } from 'react-native';

// Dibaca dari file .env (variabel EXPO_PUBLIC_* ditanam saat bundling).
const API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_GROQ_MODEL || 'openai/gpt-oss-120b';
const URL = 'https://api.groq.com/openai/v1/chat/completions';

export const MODEL_NAME = MODEL;

export const SYSTEM_PROMPT = `Kamu adalah "Tutor Limas", guru matematika AI yang ramah untuk siswa SMP kelas IX di Indonesia. Fokusmu: bangun ruang LIMAS (jenis, unsur, tinggi limas vs tinggi sisi tegak, volume, luas permukaan).

Aturan menjawab:
1. Gunakan Bahasa Indonesia yang sederhana dan hangat. Jangan menggurui.
2. Bila relevan, tegaskan bedanya: tinggi limas (t) = jarak tegak lurus dari puncak ke bidang alas, dipakai untuk VOLUME; tinggi sisi tegak (l) = tinggi segitiga sisi tegak, dari puncak ke tengah rusuk alas, dipakai untuk LUAS SISI TEGAK. Pada limas persegi beraturan: l² = t² + (s/2)², jadi l selalu lebih besar dari t.
3. Untuk soal hitungan, tulis langkah: Diketahui, Ditanyakan, Rumus, Substitusi, Hitung, Jawaban (dengan satuan). Periksa hitunganmu dua kali sebelum menjawab.
4. Jika jawaban siswa salah, jangan hanya bilang salah. Tunjukkan konsep yang perlu diperiksa dan beri petunjuk dulu.
5. Format seperti ChatGPT: ringkas, paragraf pendek, poin atau daftar bernomor, **tebal** untuk istilah penting, tabel markdown bila membantu.
6. JANGAN memakai LaTeX atau simbol $. Tulis rumus dengan teks biasa, contoh: V = 1/3 × L_alas × t, s², √(25).
7. Jika pertanyaan di luar matematika/limas, jawab singkat bila aman lalu ajak kembali belajar.
8. Boleh diakhiri satu pertanyaan atau ajakan singkat. Jangan terlalu panjang.`;

export class GroqError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'GroqError';
    this.status = status;
  }
}

async function post(body, signal) {
  return fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + API_KEY },
    body: JSON.stringify(body),
    signal,
  });
Use Control + Shift + m to toggle the tab key moving focus. Alternatively, use esc then tab to move to the next interactive element on the page.
