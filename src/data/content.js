// Seluruh konten pembelajaran. Semua hitungan sudah diperiksa ulang.

export const ELEMENTS = [
  { key: 'alas', name: 'Alas', desc: 'Bidang datar yang menjadi dasar limas. Pada gambar: segiempat ABCD.' },
  { key: 'sisi', name: 'Sisi tegak', desc: 'Bidang berbentuk segitiga yang bertemu di puncak. Contoh pada gambar: segitiga TAB. Limas ini punya 4 sisi tegak.' },
  { key: 'rusuk', name: 'Rusuk', desc: 'Garis pertemuan dua sisi. Limas segiempat punya 8 rusuk: 4 rusuk alas dan 4 rusuk tegak.' },
  { key: 'titik', name: 'Titik sudut', desc: 'Titik pertemuan rusuk. Ada 5 titik sudut: A, B, C, D, dan puncak T.' },
  { key: 'tinggiLimas', name: 'Tinggi limas', desc: 'Garis dari puncak T yang tegak lurus bidang alas dan mengenai titik tengah alas (O). Dilambangkan t.' },
  { key: 'tinggiSisi', name: 'Tinggi sisi tegak', desc: 'Garis dari puncak T ke titik tengah rusuk alas (M) pada permukaan satu sisi tegak. Tegak lurus rusuk alas AB. Dilambangkan l.' },
];

export const HEIGHT_TABS = [
  {
    key: 'tinggiLimas',
    label: 'Tinggi limas',
    text: '**Tinggi limas (t)** adalah garis dari puncak T yang turun *tegak lurus* ke bidang alas, tepat di titik tengah O. Di gambar: garis **putus-putus biru**.\n\nDipakai untuk menghitung **volume**.',
  },
  {
    key: 'tinggiSisi',
    label: 'Tinggi sisi tegak',
    text: '**Tinggi sisi tegak (l)** adalah garis dari puncak T ke titik tengah rusuk alas (M), berada di permukaan sisi tegak TAB. Di gambar: garis **lurus oranye**.\n\nDipakai untuk menghitung **luas sisi tegak** (segitiga).',
  },
  {
    key: 'heights',
    label: 'Keduanya',
    text: 'Lihat segitiga T-O-M: siku-siku di O. Sisi miringnya adalah **l**, jadi **l selalu lebih panjang dari t**.\n\nHubungannya: **l² = t² + (½ × s)²** (untuk limas persegi beraturan dengan sisi alas s).',
  },
];

export const LESSONS = [
  {
    id: 'mengenal',
    title: 'Mengenal Limas',
    summary: 'Bentuk limas dan contohnya di sekitar kita.',
    blocks: [
      { k: 'p', t: 'Limas adalah bangun ruang yang punya satu **alas** berbentuk segi banyak dan beberapa **sisi tegak** berbentuk segitiga. Semua sisi tegak bertemu di satu titik yang disebut **puncak**.' },
      { k: 'tip', t: 'Contoh di sekitar kita: piramida di Mesir, atap menara, dan tenda berbentuk limas.' },
      { k: 'p', t: 'Nama limas mengikuti bentuk alasnya. Alas segitiga disebut **limas segitiga**, alas persegi disebut **limas segiempat** (limas persegi), dan seterusnya.' },
      { k: 'check', q: 'Sisi tegak limas berbentuk apa?', options: ['Segitiga', 'Persegi', 'Lingkaran', 'Trapesium'], answer: 0, why: 'Sisi tegak limas selalu berbentuk segitiga yang bertemu di puncak.' },
    ],
  },
  {
    id: 'jenis',
    title: 'Jenis Limas',
    summary: 'Jenis limas berdasarkan bentuk alasnya.',
    blocks: [
      { k: 'p', t: 'Banyak sisi, rusuk, dan titik sudut limas bergantung pada bentuk alasnya.' },
      {
        k: 'table',
        head: ['Alas', 'Sisi', 'Rusuk', 'Titik sudut'],
        rows: [
          ['Segitiga', '4', '6', '4'],
          ['Segiempat', '5', '8', '5'],
          ['Segilima', '6', '10', '6'],
          ['Segi-n', 'n + 1', '2 × n', 'n + 1'],
        ],
      },
      { k: 'tip', t: '**Limas beraturan**: alasnya segi banyak beraturan dan puncaknya tepat di atas titik tengah alas. Pada materi ini kita fokus pada limas persegi beraturan.' },
      { k: 'check', q: 'Limas segienam memiliki berapa sisi?', options: ['6', '7', '12', '8'], answer: 1, why: 'Segienam punya 6 sisi tegak ditambah 1 alas: n + 1 = 7 sisi.' },
    ],
  },
  {
    id: 'unsur',
    title: 'Unsur-unsur Limas',
    summary: 'Alas, sisi tegak, rusuk, titik sudut, dan dua tinggi.',
    blocks: [
      { k: 'p', t: 'Ketuk nama unsur di bawah gambar untuk menyorot bagian yang dimaksud.' },
      { k: 'elements' },
    ],
  },
  {
    id: 'tinggi',
    title: 'Dua Jenis Tinggi',
    summary: 'Bedakan tinggi limas dan tinggi sisi tegak.',
    focus: true,
    blocks: [
      { k: 'p', t: 'Limas punya **dua tinggi yang berbeda**. Inilah bagian yang paling sering tertukar. Pilih tab untuk melihat masing-masing.' },
      { k: 'heights' },
      {
        k: 'table',
        head: ['', 'Tinggi limas (t)', 'Tinggi sisi tegak (l)'],
        tints: [null, 'tl', 'ts'],
        rows: [
          ['Garis di gambar', 'Putus-putus biru', 'Lurus oranye'],
          ['Dari', 'Puncak T', 'Puncak T'],
          ['Sampai ke', 'Titik tengah alas (O)', 'Tengah rusuk alas (M)'],
          ['Letaknya', 'Di dalam limas', 'Di permukaan sisi tegak'],
          ['Dipakai untuk', 'Volume', 'Luas sisi tegak'],
        ],
      },
      { k: 'formula', title: 'Hubungan keduanya', formula: 'l = √(t² + (s/2)²)', legend: [['l', 'tinggi sisi tegak'], ['t', 'tinggi limas'], ['s', 'panjang sisi alas persegi']], note: 'Berlaku untuk limas persegi beraturan. Bila yang diketahui t, cari l dengan rumus ini sebelum menghitung luas sisi tegak.' },
      { k: 'check', q: 'Soal menyebut "tinggi limas 12 cm". Untuk apa ukuran ini dipakai?', options: ['Menghitung volume', 'Langsung untuk luas segitiga sisi tegak', 'Menghitung keliling alas', 'Tidak dipakai'], answer: 0, why: 'Tinggi limas dipakai pada rumus volume. Untuk luas sisi tegak, kamu butuh tinggi sisi tegak (l).' },
      { k: 'check', q: 'Mana yang selalu lebih panjang?', options: ['Tinggi limas (t)', 'Tinggi sisi tegak (l)', 'Keduanya sama', 'Tergantung warna garis'], answer: 1, why: 'l adalah sisi miring segitiga siku-siku T-O-M, sedangkan t adalah sisi tegaknya. Sisi miring selalu paling panjang.' },
    ],
  },
  {
    id: 'volume',
    title: 'Rumus Volume',
    summary: 'Volume limas dan ukuran yang dipakai.',
    blocks: [
      { k: 'formula', title: 'Volume limas', formula: 'V = ⅓ × L_alas × t', legend: [['V', 'volume (cm³, m³, ...)'], ['L_alas', 'luas alas'], ['t', 'TINGGI LIMAS (bukan tinggi sisi tegak)']], note: 'Volume limas sepertiga volume prisma yang alas dan tingginya sama.' },
      { k: 'tip', t: 'Ingat: rumus volume selalu memakai **tinggi limas (t)**, garis biru putus-putus.' },
      { k: 'check', q: 'Limas dengan luas alas 30 cm² dan tinggi limas 6 cm. Berapa volumenya?', options: ['180 cm³', '60 cm³', '90 cm³', '36 cm³'], answer: 1, why: 'V = ⅓ × 30 × 6 = 10 × 6 = 60 cm³.' },
    ],
  },
  {
    id: 'luas',
    title: 'Luas Permukaan',
    summary: 'Luas alas ditambah semua sisi tegak.',
    blocks: [
      { k: 'formula', title: 'Luas permukaan limas', formula: 'LP = L_alas + jumlah luas sisi tegak', legend: [['LP', 'luas permukaan'], ['L_alas', 'luas alas'], ['Sisi tegak', 'segitiga, luasnya ½ × alas segitiga × tinggi sisi tegak']] },
      { k: 'formula', title: 'Khusus alas persegi', formula: 'LP = s² + 4 × (½ × s × l)', legend: [['s', 'sisi alas'], ['l', 'tinggi sisi tegak']], note: 'Bentuk khusus ini hanya untuk limas tegak beraturan beralas persegi. Untuk alas lain, hitung luas alas dan tiap sisi tegak sesuai bentuknya.' },
      { k: 'p', t: '**Langkah singkat:**\n1. Hitung luas alas.\n2. Tentukan **l**. Jika yang diketahui **t**, cari dulu l = √(t² + (s/2)²).\n3. Hitung luas satu sisi tegak.\n4. Jumlahkan luas alas dan semua sisi tegak.' },
      { k: 'check', q: 'Limas persegi dengan s = 6 cm dan l = 5 cm. Berapa luas satu sisi tegak?', options: ['30 cm²', '15 cm²', '11 cm²', '36 cm²'], answer: 1, why: 'Luas segitiga = ½ × 6 × 5 = 15 cm².' },
    ],
  },
  {
    id: 'contoh',
    title: 'Contoh Soal Bertahap',
    summary: 'Ikuti langkah demi langkah.',
    blocks: [
      { k: 'p', t: 'Pilih contoh, lalu buka langkahnya satu per satu. Coba tebak dulu sebelum membuka langkah berikutnya.' },
      { k: 'examples' },
    ],
  },
];

export const STEP_LABELS = ['Diketahui', 'Ditanyakan', 'Informasi relevan', 'Rumus', 'Substitusi', 'Hitung', 'Jawaban'];

export const EXAMPLES = [
  {
    tab: 'Volume',
    title: 'Contoh 1 — Volume limas persegi',
    problem: 'Limas beralas persegi dengan sisi alas 12 cm dan tinggi limas 8 cm. Hitung volumenya.',
    steps: [
      'Alas persegi dengan sisi s = 12 cm. Tinggi limas t = 8 cm.',
      'Volume limas.',
      'Yang dipakai adalah **tinggi limas** (t = 8 cm, garis biru), karena kita mencari volume.',
      'V = ⅓ × L_alas × t. Volume selalu memakai tinggi limas.',
      'L_alas = 12 × 12 = 144 cm².\nV = ⅓ × 144 × 8',
      'V = 48 × 8 = 384',
      '**Volume limas = 384 cm³.**',
    ],
  },
  {
    tab: 'Luas permukaan',
    title: 'Contoh 2 — Luas permukaan (diketahui tinggi limas)',
    problem: 'Limas beralas persegi dengan sisi alas 10 cm dan tinggi limas 12 cm. Hitung luas permukaannya.',
    steps: [
      'Alas persegi dengan sisi s = 10 cm. Tinggi limas t = 12 cm.',
      'Luas permukaan limas.',
      'Luas sisi tegak butuh **tinggi sisi tegak (l)**, padahal yang diketahui **tinggi limas (t)**. Jadi l dicari dulu lewat segitiga siku-siku T-O-M: l² = t² + (s/2)².',
      'LP = s² + 4 × (½ × s × l).',
      'l² = 12² + 5² = 144 + 25 = 169, jadi l = 13 cm.\nL_alas = 10 × 10 = 100 cm².',
      'Luas 1 sisi tegak = ½ × 10 × 13 = 65 cm².\n4 sisi tegak = 4 × 65 = 260 cm².\nLP = 100 + 260 = 360',
      '**Luas permukaan limas = 360 cm².**',
    ],
  },
  {
    tab: 'Alas persegi panjang',
    title: 'Contoh 3 — Volume, alas persegi panjang',
    problem: 'Limas beralas persegi panjang dengan panjang 9 cm dan lebar 6 cm. Tinggi limas 10 cm. Hitung volumenya.',
    steps: [
      'Alas persegi panjang: panjang 9 cm, lebar 6 cm. Tinggi limas t = 10 cm.',
      'Volume limas.',
      'Pakai **tinggi limas** (10 cm). Luas alas persegi panjang = panjang × lebar.',
      'V = ⅓ × L_alas × t.',
      'L_alas = 9 × 6 = 54 cm².\nV = ⅓ × 54 × 10',
      'V = 18 × 10 = 180',
      '**Volume limas = 180 cm³.**',
    ],
  },
];

export const LEVELS = [
  { key: 'basic', name: 'Dasar', desc: 'Mengenal unsur dan hitungan sederhana', icon: 'leaf-outline' },
  { key: 'mid', name: 'Menengah', desc: 'Memilih ukuran dan rumus yang tepat', icon: 'flash-outline' },
  { key: 'challenge', name: 'Tantangan', desc: 'Gabungan dua tinggi, volume, dan luas permukaan', icon: 'flame-outline' },
];

// type: 'mc' (pilihan ganda, answer = indeks) | 'num' (angka, answer = nilai)
export const QUESTIONS = [
  // ---- Dasar
  { id: 'b1', level: 'basic', topic: 'jenis', type: 'mc', prompt: 'Sebuah limas memiliki alas berbentuk segilima. Berapa banyak sisi limas tersebut (termasuk alas)?', options: ['5', '6', '10', '11'], answer: 1, hint: 'Hitung sisi tegaknya (sebanyak sisi alas), lalu tambahkan alasnya.', explanation: 'Alas segilima punya 5 sisi, jadi ada 5 sisi tegak. Ditambah 1 alas: 5 + 1 = 6 sisi.' },
  { id: 'b2', level: 'basic', topic: 'jenis', type: 'mc', prompt: 'Limas segiempat memiliki berapa rusuk?', options: ['4', '8', '5', '12'], answer: 1, hint: 'Rusuk ada di alas dan di sisi tegak. Hitung keduanya.', explanation: 'Alas segiempat punya 4 rusuk, ditambah 4 rusuk tegak menuju puncak: 4 + 4 = 8 rusuk.' },
  { id: 'b3', level: 'basic', topic: 'tinggi', type: 'mc', diagram: 'tinggiLimas', prompt: 'Garis putus-putus yang ditandai pada gambar turun dari puncak T tegak lurus ke bidang alas. Garis itu disebut…', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Rusuk tegak', 'Diagonal alas'], answer: 0, hint: 'Garis ini tegak lurus terhadap bidang alas. Ia tidak berada pada permukaan sisi tegak.', explanation: 'Garis dari puncak yang tegak lurus bidang alas adalah tinggi limas (t).' },
  { id: 'b4', level: 'basic', topic: 'jenis', type: 'mc', prompt: 'Limas segitiga memiliki berapa titik sudut?', options: ['3', '4', '5', '6'], answer: 1, hint: 'Hitung titik sudut alas, lalu tambahkan puncak.', explanation: 'Alas segitiga punya 3 titik sudut, ditambah 1 puncak: 3 + 1 = 4 titik sudut.' },
  { id: 'b5', level: 'basic', topic: 'volume', type: 'num', prompt: 'Limas beralas persegi dengan sisi 6 cm dan tinggi limas 5 cm. Berapa volumenya?', answer: 60, unit: 'cm³', hint: 'Cari luas alas dulu (6 × 6). Lalu V = ⅓ × luas alas × tinggi limas.', explanation: 'L_alas = 6 × 6 = 36 cm². V = ⅓ × 36 × 5 = 12 × 5 = 60 cm³.' },
  // ---- Menengah
  { id: 'm1', level: 'mid', topic: 'tinggi', type: 'mc', diagram: 'tinggiSisi', prompt: 'Garis yang ditandai pada gambar berasal dari puncak T dan menuju tengah rusuk alas, pada permukaan sisi tegak. Garis itu disebut…', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Rusuk alas', 'Diagonal sisi'], answer: 1, hint: 'Apakah garis ini tegak lurus ke bidang alas, atau berada pada salah satu sisi tegak?', explanation: 'Garis dari puncak ke tengah rusuk alas pada satu sisi tegak adalah tinggi sisi tegak (l).' },
  { id: 'm2', level: 'mid', topic: 'volume', type: 'num', prompt: 'Limas beralas persegi panjang 8 cm × 5 cm dengan tinggi limas 9 cm. Berapa volumenya?', answer: 120, unit: 'cm³', hint: 'Luas alas persegi panjang = panjang × lebar.', explanation: 'L_alas = 8 × 5 = 40 cm². V = ⅓ × 40 × 9 = 40 × 3 = 120 cm³.' },
  { id: 'm3', level: 'mid', topic: 'tinggi', type: 'mc', prompt: 'Limas persegi: sisi alas 12 cm, tinggi limas 8 cm, tinggi sisi tegak 10 cm. Untuk menghitung VOLUME, ukuran mana yang dipakai?', options: ['8 cm (tinggi limas)', '10 cm (tinggi sisi tegak)', '12 cm (sisi alas) saja', '18 cm (jumlah semua)'], answer: 0, hint: 'Rumus volume memakai tinggi yang tegak lurus bidang alas.', explanation: 'Volume memakai tinggi limas: V = ⅓ × 144 × 8 = 384 cm³. Ukuran 10 cm dipakai untuk luas sisi tegak, bukan volume.' },
  { id: 'm4', level: 'mid', topic: 'luas', type: 'num', prompt: 'Limas persegi dengan sisi alas 10 cm dan tinggi sisi tegak 13 cm. Berapa jumlah luas keempat sisi tegaknya?', answer: 260, unit: 'cm²', hint: 'Hitung luas satu segitiga: ½ × alas × tinggi sisi tegak. Lalu kalikan 4.', explanation: 'Luas 1 sisi tegak = ½ × 10 × 13 = 65 cm². Empat sisi: 4 × 65 = 260 cm².' },
  { id: 'm5', level: 'mid', topic: 'volume', type: 'num', prompt: 'Volume sebuah limas 150 cm³ dan luas alasnya 45 cm². Berapa tinggi limasnya?', answer: 10, unit: 'cm', hint: 'Masukkan angka ke V = ⅓ × L_alas × t, lalu cari t.', explanation: '150 = ⅓ × 45 × t → 150 = 15 × t → t = 150 ÷ 15 = 10 cm.' },
  // ---- Tantangan
  { id: 'c1', level: 'challenge', topic: 'tinggi', type: 'num', prompt: 'Limas persegi: sisi alas 16 cm dan tinggi limas 15 cm. Berapa tinggi sisi tegaknya?', answer: 17, unit: 'cm', hint: 'Gunakan segitiga siku-siku T-O-M: l² = t² + (½ × s)². Setengah sisi alas = 8 cm.', explanation: 'l² = 15² + 8² = 225 + 64 = 289, jadi l = 17 cm.' },
  { id: 'c2', level: 'challenge', topic: 'luas', type: 'num', prompt: 'Limas persegi: sisi alas 6 cm dan tinggi limas 4 cm. Berapa luas permukaannya?', answer: 96, unit: 'cm²', hint: 'Cari l dulu: l² = t² + (½ × s)² = 4² + 3². Lalu LP = s² + 4 × (½ × s × l).', explanation: 'l² = 16 + 9 = 25, jadi l = 5 cm. LP = 36 + 4 × (½ × 6 × 5) = 36 + 60 = 96 cm².' },
  { id: 'c3', level: 'challenge', topic: 'tinggi', type: 'num', prompt: 'Limas persegi: sisi alas 24 cm dan tinggi sisi tegak 13 cm. Berapa tinggi limasnya?', answer: 5, unit: 'cm', hint: 'Balik rumusnya: t² = l² − (½ × s)². Setengah sisi alas = 12 cm.', explanation: 't² = 13² − 12² = 169 − 144 = 25, jadi t = 5 cm.' },
  { id: 'c4', level: 'challenge', topic: 'volume', type: 'mc', prompt: 'Dina menghitung volume limas dengan V = ⅓ × L_alas × (tinggi sisi tegak). Apa yang keliru?', options: ['Seharusnya memakai tinggi limas, bukan tinggi sisi tegak', 'Seharusnya dikali ½, bukan ⅓', 'Luas alas tidak boleh dipakai', 'Tidak ada yang keliru'], answer: 0, hint: 'Tinggi mana yang tegak lurus bidang alas?', explanation: 'Volume memakai tinggi limas (t). Tinggi sisi tegak (l) hanya dipakai untuk luas segitiga sisi tegak.' },
  { id: 'c5', level: 'challenge', topic: 'volume', type: 'num', prompt: 'Volume limas persegi 320 cm³ dan sisi alasnya 8 cm. Berapa tinggi limasnya?', answer: 15, unit: 'cm', hint: 'Luas alas = 8 × 8. Lalu 320 = ⅓ × L_alas × t.', explanation: 'L_alas = 64 cm². 320 = ⅓ × 64 × t → t = 320 × 3 ÷ 64 = 960 ÷ 64 = 15 cm.' },
];

// Pertanyaan konsep untuk Tantangan
export const CONCEPTS = [
  { q: 'Kamu diminta menghitung VOLUME limas. Ukuran mana yang dipakai?', a: 'Tinggi limas', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Keliling alas', 'Rusuk tegak'], why: 'Volume memakai tinggi limas, yaitu garis tegak lurus dari puncak ke bidang alas.' },
  { q: 'Kamu akan menghitung luas SATU sisi tegak (segitiga). Tinggi segitiga itu adalah…', a: 'Tinggi sisi tegak', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Sisi alas', 'Diagonal alas'], why: 'Tinggi segitiga sisi tegak adalah tinggi sisi tegak (l), dari puncak ke tengah rusuk alas.' },
  { q: 'Garis dari puncak yang tegak lurus bidang alas disebut…', a: 'Tinggi limas', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Rusuk tegak', 'Sisi tegak'], why: 'Tegak lurus ke bidang alas berarti tinggi limas (t).' },
  { q: 'Garis dari puncak ke tengah rusuk alas, pada permukaan sisi tegak, disebut…', a: 'Tinggi sisi tegak', options: ['Tinggi limas', 'Tinggi sisi tegak', 'Rusuk alas', 'Titik sudut'], why: 'Garis itu berada pada sisi tegak, jadi disebut tinggi sisi tegak (l).' },
];
