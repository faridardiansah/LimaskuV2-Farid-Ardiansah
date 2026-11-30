import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { Screen, T, Card, Btn, ProgressBar } from '../components/ui';
import PyramidDiagram from '../components/PyramidDiagram';
import { LESSONS } from '../data/content';

function MenuCard({ icon, title, sub, tint, soft, onPress }) {
  const { c } = useApp();
  return (
    <Card onPress={onPress} accessibilityLabel={title} style={{ flex: 1, gap: 10, minHeight: 124 }}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={24} color={tint} />
      </View>
      <View style={{ gap: 2 }}>
        <T style={{ fontWeight: '700' }}>{title}</T>
        <T v="sub">{sub}</T>
      </View>
    </Card>
  );
}

export default function Home() {
  const { c, go, progress } = useApp();
  const doneCount = LESSONS.filter((l) => progress.done.includes(l.id)).length;
  const nextLesson = LESSONS.find((l) => !progress.done.includes(l.id)) || LESSONS[0];
  const started = doneCount > 0;

  return (
    <Screen gap={16}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, padding: 22, gap: 14 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="triangle" size={18} color="#E0E7FF" />
          <Text style={{ color: '#E0E7FF', fontWeight: '800', letterSpacing: 1, fontSize: 13 }}>LIMASKU</Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 }}>
          Kenali limas, pahami ukurannya, kuasai rumusnya.
        </Text>
        <Btn
          v="white"
          icon="play"
          title={started ? 'Lanjut Belajar' : 'Mulai Belajar'}
          onPress={() => go('lesson', { id: nextLesson.id })}
        />
        <View style={{ gap: 6 }}>
          <Text style={{ color: '#E0E7FF', fontSize: 13, fontWeight: '600' }}>
            {doneCount} dari {LESSONS.length} materi selesai
          </Text>
          <ProgressBar value={doneCount / LESSONS.length} color="#FFFFFF" track="rgba(255,255,255,0.28)" />
        </View>
      </LinearGradient>

      <Card onPress={() => go('lesson', { id: 'tinggi' })} accessibilityLabel="Fokus: bedakan tinggi limas dan tinggi sisi tegak" style={{ gap: 12, borderColor: c.ts, borderWidth: 1.5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ backgroundColor: c.tsSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: c.ts }}>FOKUS</Text>
          </View>
          <T v="h2">Dua jenis tinggi</T>
        </View>
        <PyramidDiagram highlight="heights" maxWidth={300} />
        <T v="sub">Sering tertukar? Pelajari bedanya, kapan dipakai, dan bagaimana keduanya berhubungan.</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ color: c.primary, fontWeight: '700', fontSize: 16 }}>Bedakan sekarang</Text>
          <Ionicons name="arrow-forward" size={18} color={c.primary} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <MenuCard icon="book-outline" title="Materi" sub="7 topik singkat" tint={c.primary} soft={c.primarySoft} onPress={() => go('learn')} />
        <MenuCard icon="reader-outline" title="Contoh Soal" sub="Langkah demi langkah" tint={c.ok} soft={c.okSoft} onPress={() => go('lesson', { id: 'contoh' })} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <MenuCard icon="create-outline" title="Latihan" sub="Dasar sampai tantangan" tint={c.tl} soft={c.tlSoft} onPress={() => go('practice')} />
        <MenuCard icon="game-controller-outline" title="Tantangan" sub={progress.bestGame ? 'Skor terbaik ' + progress.bestGame : 'Kuis cepat'} tint={c.ts} soft={c.tsSoft} onPress={() => go('challenge')} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tanya Tutor AI"
        onPress={() => go('chat')}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        <LinearGradient colors={['#0F172A', '#1E293B']} style={{ borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#4F46E5', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="sparkles" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>Bingung? Tanya Tutor AI</Text>
            <Text style={{ color: '#CBD5E1', fontSize: 14, lineHeight: 20 }}>Minta penjelasan atau cek langkah hitunganmu.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </LinearGradient>
      </Pressable>
    </Screen>
  );
}
