import { Platform } from 'react-native';

// API key TIDAK ada di aplikasi lagi. Key disimpan di Cloudflare Worker.
const URL = 'https://limasku-ai.alokgg18.workers.dev';
const MODEL = 'openai/gpt-oss-120b';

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

async function explain(res) {
  if (res.status === 401) return 'API key di Cloudflare tidak valid.';
  if (res.status === 403) return 'Akses ditolak oleh server perantara.';
  if (res.status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.';
  if (res.status >= 500) return 'Server sedang bermasalah. Coba lagi sebentar lagi.';
  return 'Permintaan gagal (' + res.status + ').';
}

export async function streamChat(history, { onToken, signal }) {
  const canStream = Platform.OS === 'web' && typeof ReadableStream !== 'undefined';

  let res;
  try {
    res = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
        stream: canStream,
      }),
      signal,
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new GroqError('Tidak bisa terhubung ke server. Periksa koneksi internetmu.', 0);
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
        const piece = JSON.parse(data)?.choices?.[0]?.delta?.content;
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