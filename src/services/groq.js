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
}

async function explain(res) {
  let detail = '';
  try {
    const j = await res.json();
    detail = j?.error?.message || '';
  } catch (e) {}
  if (res.status === 401) return 'API key Groq tidak valid. Periksa EXPO_PUBLIC_GROQ_API_KEY di file .env lalu jalankan ulang dengan: npx expo start -c --web';
  if (res.status === 404) return 'Model tidak ditemukan. Periksa EXPO_PUBLIC_GROQ_MODEL di file .env.';
  if (res.status === 429) return 'Terlalu banyak permintaan ke Groq. Tunggu sebentar lalu coba lagi.';
  if (res.status >= 500) return 'Server Groq sedang bermasalah. Coba lagi sebentar lagi.';
  return 'Permintaan gagal (' + res.status + ').' + (detail ? ' ' + detail : '');
}

/**
 * Kirim percakapan ke Groq. Di web memakai streaming (SSE) supaya jawaban muncul
 * kata demi kata; di perangkat lain memakai respons biasa.
 * onToken(teksBaru) dipanggil setiap ada potongan teks.
 */
export async function streamChat(history, { onToken, signal }) {
  if (!API_KEY) {
    throw new GroqError('API key belum diatur. Isi EXPO_PUBLIC_GROQ_API_KEY di file .env lalu jalankan: npm run setup', 0);
  }

  const canStream = Platform.OS === 'web' && typeof ReadableStream !== 'undefined';
  const base = {
    model: MODEL,
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
    temperature: 0.5,
    max_completion_tokens: 4096,
    reasoning_effort: 'low',
    include_reasoning: false,
    stream: canStream,
  };

  let res;
  try {
    res = await post(base, signal);
    if (res.status === 400) {
      // Jaga-jaga bila parameter opsional tidak didukung: ulangi tanpa parameter tersebut.
      const { reasoning_effort, include_reasoning, ...plain } = base;
      res = await post(plain, signal);
    }
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new GroqError('Tidak bisa terhubung ke Groq. Periksa koneksi internetmu.', 0);
  }
  if (!res.ok) throw new GroqError(await explain(res), res.status);

  if (!canStream || !res.body || !res.body.getReader) {
    const j = await res.json();
    const text = j?.choices?.[0]?.message?.content || '';
    onToken(text);
    return text;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let full = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return full;
      try {
        const delta = JSON.parse(data)?.choices?.[0]?.delta;
        const piece = delta?.content; // bagian "reasoning" sengaja diabaikan
        if (piece) {
          full += piece;
          onToken(piece);
        }
      } catch (e) {
        // potongan JSON tidak lengkap: abaikan
      }
    }
  }
  return full;
}
