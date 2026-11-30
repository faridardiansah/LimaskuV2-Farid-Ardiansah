import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { Screen, T, Card, Btn, Chip, Callout } from '../components/ui';
import Md from '../components/Markdown';
import PyramidDiagram from '../components/PyramidDiagram';
import { LESSONS, ELEMENTS, HEIGHT_TABS, EXAMPLES, STEP_LABELS } from '../data/content';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, Consolas, monospace' });

function Elements() {
  const [sel, setSel] = useState('alas');
  const part = ELEMENTS.find((e) => e.key === sel);
  const { c } = useApp();
  return (
    <Card style={{ gap: 14 }}>
      <PyramidDiagram highlight={sel} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ELEMENTS.map((e) => (
          <Chip
            key={e.key}
            label={e.name}
            active={sel === e.key}
            onPress={() => setSel(e.key)}
            color={e.key === 'tinggiLimas' ? c.tl : e.key === 'tinggiSisi' ? c.ts : undefined}
          />
        ))}
      </View>
      <View style={{ backgroundColor: c.primarySoft, borderRadius: 14, padding: 14, gap: 4 }}>
        <T v="h2">{part.name}</T>
        <T>{part.desc}</T>
      </View>
    </Card>
  );
}

function Heights() {
  const [tab, setTab] = useState('tinggiLimas');
  const { c } = useApp();
  const cur = HEIGHT_TABS.find((t) => t.key === tab);
  const tint = tab === 'tinggiLimas' ? c.tl : tab === 'tinggiSisi' ? c.ts : c.primary;
  return (
    <Card style={{ gap: 14 }}>
      <PyramidDiagram highlight={tab} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {HEIGHT_TABS.map((t) => (
          <Chip
            key={t.key}
            label={t.label}
            active={tab === t.key}
            onPress={() => setTab(t.key)}
            color={t.key === 'tinggiLimas' ? c.tl : t.key === 'tinggiSisi' ? c.ts : c.primary}
          />
        ))}
      </View>
      <View style={{ borderLeftWidth: 4, borderLeftColor: tint, paddingLeft: 12 }}>
        <Md text={cur.text} />
      </View>
    </Card>
  );
}

function Table({ b }) {
  const { c } = useApp();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: 16, overflow: 'hidden', minWidth: '100%', backgroundColor: c.card }}>
        <View style={{ flexDirection: 'row', backgroundColor: c.primarySoft }}>
          {b.head.map((h, i) => {
            const tint = b.tints && b.tints[i] ? c[b.tints[i]] : c.text;
            return (
              <View key={i} style={{ flex: 1, minWidth: 104, padding: 12 }}>
                <Text style={{ fontWeight: '800', fontSize: 14, color: tint }}>{h}</Text>
              </View>
            );
          })}
        </View>
        {b.rows.map((r, ri) => (
          <View key={ri} style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.border }}>
            {r.map((cell, ci) => (
              <View key={ci} style={{ flex: 1, minWidth: 104, padding: 12 }}>
                <Text style={{ fontSize: 15, lineHeight: 21, color: c.text, fontWeight: ci === 0 ? '700' : '400' }}>{cell}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Formula({ b }) {
  const { c } = useApp();
  return (
    <Card style={{ gap: 12 }}>
      <T v="label">{b.title}</T>
      <View style={{ backgroundColor: c.primarySoft, borderRadius: 14, padding: 16, alignItems: 'center' }}>
        <Text selectable style={{ fontFamily: MONO, fontSize: 18, fontWeight: '700', color: c.primary, textAlign: 'center', lineHeight: 27 }}>
          {b.formula}
        </Text>
      </View>
      <View style={{ gap: 6 }}>
        {b.legend.map(([sym, mean], i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ width: 70, fontFamily: MONO, fontWeight: '700', fontSize: 14.5, color: c.text }}>{sym}</Text>
            <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, color: c.sub }}>{mean}</Text>
          </View>
        ))}
      </View>
      {b.note ? (
        <Callout icon="information-circle-outline">
          <T v="sub" style={{ color: c.text }}>{b.note}</T>
        </Callout>
      ) : null}
    </Card>
  );
}

function Check({ b }) {
  const { c } = useApp();
  const [pick, setPick] = useState(null);
  const done = pick === b.answer;
  return (
    <Card style={{ gap: 10 }}>
      <T v="label">Cek pemahaman</T>
      <T style={{ fontWeight: '600' }}>{b.q}</T>
      {b.options.map((o, i) => {
        const chosen = pick === i;
        const good = chosen && i === b.answer;
        const bad = chosen && i !== b.answer;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            onPress={() => !done && setPick(i)}
            style={{
              minHeight: 48,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: good ? c.ok : bad ? c.bad : c.border,
              backgroundColor: good ? c.okSoft : bad ? c.badSoft : 'transparent',
              paddingHorizontal: 14,
              paddingVertical: 10,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Ionicons name={good ? 'checkmark-circle' : bad ? 'close-circle' : 'ellipse-outline'} size={22} color={good ? c.ok : bad ? c.bad : c.sub} />
            <Text style={{ flex: 1, fontSize: 16, color: c.text }}>{o}</Text>
          </Pressable>
        );
      })}
      {pick !== null ? (
        <Callout tone={done ? 'ok' : 'bad'} icon={done ? 'checkmark-circle-outline' : 'help-circle-outline'}>
          <T style={{ fontWeight: '700', color: done ? c.ok : c.bad }}>{done ? 'Tepat!' : 'Belum tepat. Coba pilihan lain.'}</T>
          {done ? <T v="sub" style={{ color: c.text }}>{b.why}</T> : null}
        </Callout>
      ) : null}
    </Card>
  );
}

function Examples() {
  const { c } = useApp();
  const [ex, setEx] = useState(0);
  const [shown, setShown] = useState(1);
  const cur = EXAMPLES[ex];
  const pick = (i) => {
    setEx(i);
    setShown(1);
  };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EXAMPLES.map((e, i) => (
          <Chip key={i} label={e.tab} active={ex === i} onPress={() => pick(i)} />
        ))}
      </View>
      <Card style={{ gap: 6 }}>
        <T v="label">{cur.title}</T>
        <T style={{ fontWeight: '600' }}>{cur.problem}</T>
      </Card>
      {cur.steps.slice(0, shown).map((s, i) => (
        <Card key={ex + '-' + i} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === 6 ? c.ok : c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <T v="label">{STEP_LABELS[i]}</T>
            <Md text={s} selectable />
          </View>
        </Card>
      ))}
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {shown < cur.steps.length ? (
          <>
            <Btn title="Langkah berikutnya" icon="arrow-down" onPress={() => setShown(shown + 1)} style={{ flexGrow: 1 }} />
            <Btn title="Lihat semua" v="soft" onPress={() => setShown(cur.steps.length)} />
          </>
        ) : (
          <Btn title="Ulangi dari awal" v="soft" icon="refresh" onPress={() => setShown(1)} />
        )}
      </View>
    </View>
  );
}

function Block({ b }) {
  const { c } = useApp();
  switch (b.k) {
    case 'p':
      return <Md text={b.t} />;
    case 'tip':
      return (
        <Callout>
          <Md text={b.t} size={15} />
        </Callout>
      );
    case 'table':
      return <Table b={b} />;
    case 'formula':
      return <Formula b={b} />;
    case 'check':
      return <Check b={b} />;
    case 'elements':
      return <Elements />;
    case 'heights':
      return <Heights />;
    case 'examples':
      return <Examples />;
    default:
      return null;
  }
}

export default function Lesson({ id }) {
  const { c, go, progress, markDone } = useApp();
  const idx = Math.max(0, LESSONS.findIndex((l) => l.id === id));
  const L = LESSONS[idx];
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const done = progress.done.includes(L.id);

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => go('learn')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Ionicons name="chevron-back" size={22} color={c.primary} />
        <Text style={{ color: c.primary, fontWeight: '700', fontSize: 16 }}>Peta belajar</Text>
      </Pressable>
      <View style={{ gap: 4 }}>
        <T v="label">
          Materi {idx + 1} dari {LESSONS.length}
        </T>
        <T v="title">{L.title}</T>
      </View>

      {L.blocks.map((b, i) => (
        <Block key={L.id + i} b={b} />
      ))}

      <View style={{ gap: 10, marginTop: 8 }}>
        {next ? (
          <Btn
            title={'Lanjut: ' + next.title}
            icon="arrow-forward"
            onPress={() => {
              markDone(L.id);
              go('lesson', { id: next.id });
            }}
          />
        ) : (
          <Btn
            title="Selesai — coba latihan"
            icon="create-outline"
            onPress={() => {
              markDone(L.id);
              go('practice');
            }}
          />
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {prev ? <Btn title="Sebelumnya" v="ghost" small onPress={() => go('lesson', { id: prev.id })} style={{ flex: 1 }} /> : null}
          <Btn
            title={done ? 'Sudah selesai ✓' : 'Tandai selesai'}
            v="ghost"
            small
            disabled={done}
            onPress={() => markDone(L.id)}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </Screen>
  );
}
