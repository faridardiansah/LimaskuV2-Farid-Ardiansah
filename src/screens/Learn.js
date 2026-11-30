import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { Screen, T, Card, ProgressBar } from '../components/ui';
import { LESSONS } from '../data/content';

export default function Learn() {
  const { c, go, progress } = useApp();
  const doneCount = LESSONS.filter((l) => progress.done.includes(l.id)).length;

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="title">Peta Belajar</T>
        <T v="sub">Ikuti urutan materi, atau langsung loncat ke topik yang kamu butuhkan.</T>
      </View>

      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T style={{ fontWeight: '700' }}>Progres materi</T>
          <T v="sub">
            {doneCount} / {LESSONS.length} selesai
          </T>
        </View>
        <ProgressBar value={doneCount / LESSONS.length} />
      </Card>

      {LESSONS.map((l, i) => {
        const done = progress.done.includes(l.id);
        return (
          <Card
            key={l.id}
            onPress={() => go('lesson', { id: l.id })}
            accessibilityLabel={'Materi ' + (i + 1) + ': ' + l.title}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              borderColor: l.focus ? c.ts : c.border,
              borderWidth: l.focus ? 1.5 : 1,
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: done ? c.ok : c.primarySoft,
              }}
            >
              {done ? (
                <Ionicons name="checkmark" size={24} color="#fff" />
              ) : (
                <Text style={{ fontWeight: '800', fontSize: 17, color: c.primary }}>{i + 1}</Text>
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <T style={{ fontWeight: '700' }}>{l.title}</T>
                {l.focus ? (
                  <View style={{ backgroundColor: c.tsSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: c.ts }}>FOKUS</Text>
                  </View>
                ) : null}
              </View>
              <T v="sub">{l.summary}</T>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.sub} />
          </Card>
        );
      })}
    </Screen>
  );
}
