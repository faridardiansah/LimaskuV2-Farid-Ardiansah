import React from 'react';
import { View, Text } from 'react-native';
import { useApp } from '../state';
import { Screen, T, Card } from '../components/ui';

export const DEVELOPER = {
  name: 'Farid Ardiansah',
  initials: 'FA',
  nim: '2225250125',
  kelas: '3E',
  fakultas: 'FKIP',
  prodi: 'Pendidikan Matematika',
  univ: 'Universitas Sultan Ageng Tirtayasa',
};

function Row({ label, value }) {
  return (
    <View style={{ gap: 2 }}>
      <T v="label">{label}</T>
      <T style={{ fontWeight: '600' }}>{value}</T>
    </View>
  );
}

export default function Developer() {
  const { c } = useApp();
  const d = DEVELOPER;

  return (
    <Screen>
      <Card style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View
            accessibilityElementsHidden
            style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 1 }}>{d.initials}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: c.tl, letterSpacing: 1.2 }}>PENGEMBANG MEDIA</Text>
            <T v="title">{d.name}</T>
          </View>
        </View>

        <T v="sub">
          Mahasiswa Pendidikan Matematika yang mengembangkan LimasKu sebagai media pembelajaran interaktif untuk membantu siswa memahami
          materi bangun ruang limas.
        </T>

        <View style={{ height: 1, backgroundColor: c.border }} />

        <View style={{ gap: 14 }}>
          <Row label="Nama" value={d.name} />
          <Row label="NIM" value={d.nim} />
          <Row label="Kelas" value={d.kelas} />
          <Row label="Fakultas" value={d.fakultas} />
          <Row label="Program Studi" value={d.prodi} />
          <Row label="Universitas" value={d.univ} />
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <T v="h2">Tentang Media LimasKu</T>
        <T v="sub">
          LimasKu adalah media pembelajaran matematika interaktif yang dirancang untuk membantu siswa mempelajari bangun ruang limas. Media
          ini dilengkapi dengan materi, ilustrasi, latihan soal, tantangan, dan Tutor AI untuk mendukung proses pembelajaran.
        </T>
      </Card>
    </Screen>
  );
}
