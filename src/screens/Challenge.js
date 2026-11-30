import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { Screen, T, Card, Btn, ProgressBar, Callout } from '../components/ui';
import PyramidDiagram from '../components/PyramidDiagram';
import { ELEMENTS, CONCEPTS } from '../data/content';

const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// 5 ronde gambar + 3 ronde konsep = 8 ronde
function buildRounds() {
  const diagram = shuffle(ELEMENTS)
    .slice(0, 5)
    .map((p) => {
      let distract = shuffle(ELEMENTS.filter((x) => x.key !== p.key)).slice(0, 3);
      // Dua tinggi paling sering tertukar, jadi pasangannya selalu muncul sebagai pilihan.
      if (p.key === 'tinggiLimas' || p.key === 'tinggiSisi') {
        const twin = ELEMENTS.find((x) => x.key === (p.key === 'tinggiLimas' ? 'tinggiSisi' : 'tinggiLimas'));
        distract = [twin, ...distract.filter((x) => x.key !== twin.key)].slice(0, 3);
      }
      return {
        kind: 'diagram',
        hl: p.key,
        q: 'Bagian mana yang sedang disorot pada gambar?',
        options: shuffle([p, ...distract].map((x) => x.name)),
        answer: p.name,
        why: p.desc,
      };
    });
  const concept = shuffle(CONCEPTS)
    .slice(0, 3)
    .map((x) => ({ kind: 'concept', q: x.q, options: shuffle(x.options), answer: x.a, why: x.why }));
  return shuffle([...diagram, ...concept]);
}

export default function Challenge() {
  const { c, progress, setBestGame } = useApp();
  const [phase, setPhase] = useState('intro'); // intro | play | done
  const [rounds, setRounds] = useState([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [isBest, setIsBest] = useState(false);

  const start = () => {
    setRounds(buildRounds());
    setI(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setCorrect(0);
    setIsBest(false);
    setPhase('play');
  };

  if (phase === 'intro') {
    return (
      <Screen>
        <View style={{ gap: 4 }}>
          <T v="title">Tantangan</T>
          <T v="sub">Kuis cepat tanpa batas waktu. Kenali bagian limas dan pilih tinggi yang tepat.</T>
        </View>
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Ionicons name="trophy-outline" size={28} color={c.ts} />
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: '700' }}>Skor terbaikmu</T>
              <T v="sub">{progress.bestGame ? progress.bestGame + ' poin' : 'Belum ada. Ayo mulai!'}</T>
            </View>
          </View>
          <T v="sub">8 ronde. Jawaban benar bernilai 10 poin, ditambah bonus untuk jawaban benar beruntun.</T>
        </Card>
        <Btn title="Mulai Tantangan" icon="play" onPress={start} />
      </Screen>
    );
  }

  if (phase === 'done') {
    const pct = Math.round((correct / rounds.length) * 100);
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 26 }}>
          {isBest ? (
            <View style={{ backgroundColor: c.tsSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: c.ts }}>REKOR BARU!</Text>
            </View>
          ) : null}
          <Text style={{ fontSize: 56, fontWeight: '800', color: c.primary }}>{score}</Text>
          <T style={{ fontWeight: '700' }}>poin</T>
          <T v="sub">
            {correct} dari {rounds.length} benar ({pct}%)
          </T>
        </Card>
        <Btn title="Main lagi" icon="refresh" onPress={start} />
        <Btn title="Kembali ke menu" v="ghost" onPress={() => setPhase('intro')} />
      </Screen>
    );
  }

  const r = rounds[i];
  const answered = picked !== null;
  const gotIt = answered && picked === r.answer;

  const choose = (opt) => {
    if (answered) return;
    setPicked(opt);
    if (opt === r.answer) {
      setScore((s) => s + 10 + Math.min(streak, 4) * 2);
      setStreak((s) => s + 1);
      setCorrect((n) => n + 1);
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (i + 1 >= rounds.length) {
      if (score > (progress.bestGame || 0)) {
        setBestGame(score);
        setIsBest(true);
      }
      setPhase('done');
      return;
    }
    setI(i + 1);
    setPicked(null);
  };

  return (
    <Screen>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T v="label">
            Ronde {i + 1}/{rounds.length}
          </T>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            {streak >= 2 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Ionicons name="flame" size={18} color={c.ts} />
                <Text style={{ fontWeight: '800', color: c.ts }}>{streak}</Text>
              </View>
            ) : null}
            <Text style={{ fontWeight: '800', color: c.primary, fontSize: 16 }}>{score} poin</Text>
          </View>
        </View>
        <ProgressBar value={(i + (answered ? 1 : 0)) / rounds.length} color={c.ts} />
      </View>

      <Card style={{ gap: 14 }}>
        {r.kind === 'diagram' ? <PyramidDiagram highlight={r.hl} hideLabels maxWidth={300} /> : null}
        <T style={{ fontWeight: '600', fontSize: 17, lineHeight: 26 }}>{r.q}</T>
        <View style={{ gap: 10 }}>
          {r.options.map((o) => {
            const chosen = picked === o;
            const good = answered && o === r.answer;
            const bad = chosen && o !== r.answer;
            return (
              <Pressable
                key={o}
                accessibilityRole="button"
                disabled={answered}
                onPress={() => choose(o)}
                style={{
                  minHeight: 52,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: good ? c.ok : bad ? c.bad : c.border,
                  backgroundColor: good ? c.okSoft : bad ? c.badSoft : 'transparent',
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{o}</Text>
                {good ? <Ionicons name="checkmark-circle" size={22} color={c.ok} /> : null}
                {bad ? <Ionicons name="close-circle" size={22} color={c.bad} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>

      {answered ? (
        <>
          <Callout tone={gotIt ? 'ok' : 'bad'} icon={gotIt ? 'checkmark-circle-outline' : 'help-circle-outline'}>
            <T style={{ fontWeight: '800', color: gotIt ? c.ok : c.bad }}>{gotIt ? 'Tepat!' : 'Jawaban yang benar: ' + r.answer}</T>
            <T v="sub" style={{ color: c.text, marginTop: 2 }}>{r.why}</T>
          </Callout>
          <Btn title={i + 1 >= rounds.length ? 'Lihat hasil' : 'Ronde berikutnya'} icon="arrow-forward" onPress={next} />
        </>
      ) : null}
    </Screen>
  );
}
