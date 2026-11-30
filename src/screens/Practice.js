import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { Screen, T, Card, Btn, Chip, ProgressBar, Callout } from '../components/ui';
import Md from '../components/Markdown';
import PyramidDiagram from '../components/PyramidDiagram';
import { LEVELS, QUESTIONS, LESSONS } from '../data/content';

const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// Terima "12,5" maupun "12.5"; abaikan satuan yang ikut diketik.
const parseNum = (s) => {
  const n = parseFloat(String(s).trim().replace(',', '.').replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};
const isRight = (q, val) => {
  const n = parseNum(val);
  return Number.isFinite(n) && Math.abs(n - q.answer) <= Math.max(0.01, Math.abs(q.answer) * 0.005);
};

function prepare(level) {
  return QUESTIONS.filter((q) => q.level === level).map((q) =>
    q.type === 'mc' ? { ...q, opts: shuffle(q.options.map((t, i) => ({ t, ok: i === q.answer }))) } : q
  );
}

function LevelPicker({ onPick }) {
  const { c, progress } = useApp();
  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="title">Latihan</T>
        <T v="sub">Satu soal per layar. Setelah menjawab, kamu dapat pembahasan, bukan hanya skor.</T>
      </View>
      {LEVELS.map((l) => {
        const tries = progress.attempts.filter((a) => a.level === l.key);
        const best = tries.length ? Math.max(...tries.map((a) => Math.round((a.score / a.total) * 100))) : null;
        const n = QUESTIONS.filter((q) => q.level === l.key).length;
        return (
          <Card key={l.key} onPress={() => onPick(l.key)} accessibilityLabel={'Level ' + l.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={l.icon} size={26} color={c.primary} />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <T v="h2">{l.name}</T>
              <T v="sub">{l.desc}</T>
              <T v="sub" style={{ marginTop: 2 }}>
                {n} soal{best !== null ? ' · skor terbaik ' + best + '%' : ''}
              </T>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.sub} />
          </Card>
        );
      })}
    </Screen>
  );
}

function Result({ level, qs, results, onAgain, onLevels, onNextLevel }) {
  const { c, go, askAI } = useApp();
  const score = results.filter((r) => r.ok).length;
  const pct = Math.round((score / qs.length) * 100);
  const wrong = results.filter((r) => !r.ok);
  const topics = [...new Set(wrong.map((r) => qs.find((q) => q.id === r.id).topic))];
  const lvl = LEVELS.find((l) => l.key === level);
  const msg = pct === 100 ? 'Sempurna! Kamu sudah menguasai level ini.' : pct >= 60 ? 'Bagus! Tinggal rapikan beberapa bagian.' : 'Tidak apa-apa. Ulangi materinya, lalu coba lagi.';
  const next = LEVELS[LEVELS.findIndex((l) => l.key === level) + 1];

  const askWrong = () => {
    const items = wrong.slice(0, 3).map((r) => {
      const q = qs.find((x) => x.id === r.id);
      return '- ' + q.prompt + ' (jawabanku: ' + r.given + ')';
    });
    askAI('Aku salah mengerjakan soal limas berikut. Tolong jelaskan langkahnya dengan sederhana dan beri petunjuk dulu:\n' + items.join('\n'));
  };

  return (
    <Screen>
      <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 24 }}>
        <T v="label">Hasil level {lvl.name}</T>
        <Text style={{ fontSize: 56, fontWeight: '800', color: pct >= 60 ? c.ok : c.ts }}>{pct}%</Text>
        <T style={{ fontWeight: '700' }}>
          {score} dari {qs.length} soal benar
        </T>
        <T v="sub" style={{ textAlign: 'center' }}>{msg}</T>
      </Card>

      {topics.length ? (
        <Card style={{ gap: 10 }}>
          <T v="h2">Perlu diulang</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {topics.map((t) => {
              const l = LESSONS.find((x) => x.id === t);
              return <Chip key={t} label={l.title} onPress={() => go('lesson', { id: t })} />;
            })}
          </View>
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <T v="h2">Tinjauan jawaban</T>
        {results.map((r, i) => {
          const q = qs.find((x) => x.id === r.id);
          return (
            <View key={r.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Ionicons name={r.ok ? 'checkmark-circle' : 'close-circle'} size={22} color={r.ok ? c.ok : c.bad} style={{ marginTop: 1 }} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="sub" style={{ color: c.text }}>
                  {i + 1}. {q.prompt}
                </T>
              </View>
            </View>
          );
        })}
      </Card>

      <View style={{ gap: 10 }}>
        {wrong.length ? <Btn title="Tanya Tutor AI soal yang salah" icon="sparkles" onPress={askWrong} /> : null}
        {pct >= 60 && next ? <Btn title={'Lanjut ke level ' + next.name} icon="arrow-forward" v={wrong.length ? 'soft' : 'primary'} onPress={() => onNextLevel(next.key)} /> : null}
        <Btn title="Ulangi level ini" v="soft" icon="refresh" onPress={onAgain} />
        <Btn title="Pilih level lain" v="ghost" onPress={onLevels} />
      </View>
    </Screen>
  );
}

export default function Practice() {
  const { c, addAttempt } = useApp();
  const [level, setLevel] = useState(null);
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null); // indeks opsi (mc)
  const [text, setText] = useState(''); // jawaban angka
  const [phase, setPhase] = useState('answer'); // answer | wrong | review
  const [results, setResults] = useState([]);
  const [tried, setTried] = useState(false); // sudah salah di percobaan pertama
  const [finished, setFinished] = useState(false);

  const start = (lv) => {
    setLevel(lv);
    setQs(prepare(lv));
    setI(0);
    setSel(null);
    setText('');
    setPhase('answer');
    setResults([]);
    setTried(false);
    setFinished(false);
  };
  const toLevels = () => {
    setLevel(null);
    setFinished(false);
  };

  if (!level) return <LevelPicker onPick={start} />;
  if (finished) {
    return <Result level={level} qs={qs} results={results} onAgain={() => start(level)} onLevels={toLevels} onNextLevel={start} />;
  }

  const q = qs[i];
  const lvl = LEVELS.find((l) => l.key === level);
  const given = q.type === 'mc' ? (sel !== null ? q.opts[sel].t : '') : text;
  const canCheck = q.type === 'mc' ? sel !== null : text.trim().length > 0;
  const correctText = q.type === 'mc' ? q.opts.find((o) => o.ok).t : q.answer + ' ' + (q.unit || '');

  const check = () => {
    const ok = q.type === 'mc' ? q.opts[sel].ok : isRight(q, text);
    if (ok) {
      setResults((r) => [...r, { id: q.id, ok: !tried, given, how: tried ? 'retry' : 'first' }]);
      setPhase('review');
    } else {
      setTried(true);
      setPhase('wrong');
    }
  };
  const showAnswer = () => {
    setResults((r) => (r.find((x) => x.id === q.id) ? r : [...r, { id: q.id, ok: false, given, how: 'reveal' }]));
    setPhase('review');
  };
  const retry = () => {
    setSel(null);
    setText('');
    setPhase('answer');
  };
  const nextQ = () => {
    if (i + 1 >= qs.length) {
      const score = results.filter((r) => r.ok).length;
      addAttempt({ level, score, total: qs.length, at: new Date().toISOString() });
      setFinished(true);
      return;
    }
    setI(i + 1);
    setSel(null);
    setText('');
    setPhase('answer');
    setTried(false);
  };

  const how = results.find((r) => r.id === q.id)?.how;
  const solved = how === 'first' || how === 'retry';

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Pressable accessibilityRole="button" onPress={toLevels} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="close" size={22} color={c.sub} />
              <T v="sub">Keluar</T>
            </Pressable>
            <T v="label">
              {lvl.name} · Soal {i + 1}/{qs.length}
            </T>
          </View>
          <ProgressBar value={(i + (phase === 'review' ? 1 : 0)) / qs.length} />
        </View>

        <Card style={{ gap: 14 }}>
          {q.diagram ? <PyramidDiagram highlight={q.diagram} hideLabels maxWidth={300} /> : null}
          <T style={{ fontWeight: '600', fontSize: 17, lineHeight: 26 }}>{q.prompt}</T>

          {q.type === 'mc' ? (
            <View style={{ gap: 10 }}>
              {q.opts.map((o, k) => {
                const chosen = sel === k;
                const reveal = phase === 'review';
                const good = reveal && o.ok;
                const bad = (phase === 'wrong' || reveal) && chosen && !o.ok;
                return (
                  <Pressable
                    key={k}
                    accessibilityRole="button"
                    disabled={phase !== 'answer'}
                    onPress={() => setSel(k)}
                    style={{
                      minHeight: 52,
                      borderRadius: 14,
                      borderWidth: 1.5,
                      borderColor: good ? c.ok : bad ? c.bad : chosen ? c.primary : c.border,
                      backgroundColor: good ? c.okSoft : bad ? c.badSoft : chosen ? c.primarySoft : 'transparent',
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: chosen || good ? (good ? c.ok : bad ? c.bad : c.primary) : c.border }}>
                      <Text style={{ fontWeight: '800', fontSize: 13, color: chosen || good ? '#fff' : c.sub }}>{String.fromCharCode(65 + k)}</Text>
                    </View>
                    <Text style={{ flex: 1, fontSize: 16, color: c.text }}>{o.t}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TextInput
                value={text}
                onChangeText={setText}
                editable={phase === 'answer'}
                placeholder="Ketik jawabanmu"
                placeholderTextColor={c.sub}
                keyboardType="decimal-pad"
                inputMode="decimal"
                onSubmitEditing={() => canCheck && phase === 'answer' && check()}
                style={{
                  flex: 1,
                  minHeight: 52,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: phase === 'wrong' ? c.bad : phase === 'review' ? c.ok : c.border,
                  paddingHorizontal: 16,
                  fontSize: 18,
                  fontWeight: '700',
                  color: c.text,
                  backgroundColor: c.bg,
                }}
              />
              <Text style={{ fontSize: 17, fontWeight: '700', color: c.sub, minWidth: 36 }}>{q.unit}</Text>
            </View>
          )}
        </Card>

        {phase === 'wrong' ? (
          <Callout tone="bad" icon="help-circle-outline">
            <T style={{ fontWeight: '800', color: c.bad }}>Belum tepat</T>
            <T v="sub" style={{ color: c.text, marginTop: 2 }}>{q.hint}</T>
          </Callout>
        ) : null}

        {phase === 'review' ? (
          <Callout tone={solved ? 'ok' : 'ts'} icon={solved ? 'checkmark-circle-outline' : 'bulb-outline'}>
            <T style={{ fontWeight: '800', color: solved ? c.ok : c.ts }}>
              {how === 'first' ? 'Tepat!' : how === 'retry' ? 'Benar di percobaan kedua' : 'Jawaban yang benar: ' + correctText}
            </T>
            <View style={{ marginTop: 4 }}>
              <Md text={'**Pembahasan:** ' + q.explanation} size={15} />
            </View>
          </Callout>
        ) : null}

        <View style={{ gap: 10 }}>
          {phase === 'answer' ? <Btn title="Periksa jawaban" icon="checkmark" disabled={!canCheck} onPress={check} /> : null}
          {phase === 'wrong' ? (
            <>
              <Btn title="Coba lagi" icon="refresh" onPress={retry} />
              <Btn title="Lihat pembahasan" v="ghost" onPress={showAnswer} />
            </>
          ) : null}
          {phase === 'review' ? <Btn title={i + 1 >= qs.length ? 'Lihat hasil' : 'Soal berikutnya'} icon="arrow-forward" onPress={nextQ} /> : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
