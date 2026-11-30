import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Platform, StatusBar as RNStatusBar, useColorScheme, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from './src/state';
import { light, dark as darkPalette, wrap } from './src/theme';
import { load, save } from './src/storage';
import Home from './src/screens/Home';
import Learn from './src/screens/Learn';
import Lesson from './src/screens/Lesson';
import Practice from './src/screens/Practice';
import Challenge from './src/screens/Challenge';
import Chat from './src/screens/Chat';
import Developer from './src/screens/Developer';

// Perbaikan tampilan khusus web: tinggi penuh, tanpa scroll halaman, tanpa outline di input.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent =
    'html,body,#root{height:100%;margin:0}body{overflow:hidden;-webkit-text-size-adjust:100%}' +
    '#root{display:flex}*{-webkit-tap-highlight-color:transparent}textarea,input{outline:none}';
  document.head.appendChild(style);
  document.title = 'LimasKu — Belajar Bangun Ruang Limas';
}

const TABS = [
  { name: 'home', label: 'Beranda', icon: 'home-outline', iconOn: 'home' },
  { name: 'learn', label: 'Materi', icon: 'book-outline', iconOn: 'book' },
  { name: 'practice', label: 'Latihan', icon: 'create-outline', iconOn: 'create' },
  { name: 'challenge', label: 'Tantangan', icon: 'game-controller-outline', iconOn: 'game-controller' },
  { name: 'chat', label: 'Tanya AI', icon: 'sparkles-outline', iconOn: 'sparkles' },
];

const topPad = Platform.select({ ios: 50, android: (RNStatusBar.currentHeight || 24) + 4, default: 0 });
const bottomPad = Platform.select({ ios: 16, default: 0 });

export default function App() {
  const system = useColorScheme();
  const { width } = useWindowDimensions();
  const [dark, setDark] = useState(system === 'dark');
  const [route, setRoute] = useState({ name: 'home', params: {} });
  const [progress, setProgress] = useState({ done: [], attempts: [], bestGame: 0 });
  const [pending, setPending] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await load('limas:progress', null);
      if (p) setProgress({ done: p.done || [], attempts: p.attempts || [], bestGame: p.bestGame || 0 });
      const d = await load('limas:dark', null);
      if (d !== null) setDark(!!d);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) save('limas:progress', progress);
  }, [progress, ready]);

  const go = useCallback((name, params = {}) => setRoute({ name, params }), []);
  const toggleDark = useCallback(() => {
    setDark((d) => {
      save('limas:dark', !d);
      return !d;
    });
  }, []);
  const markDone = useCallback((id) => setProgress((p) => (p.done.includes(id) ? p : { ...p, done: [...p.done, id] })), []);
  const addAttempt = useCallback((a) => setProgress((p) => ({ ...p, attempts: [...p.attempts, a].slice(-50) })), []);
  const setBestGame = useCallback((n) => setProgress((p) => ({ ...p, bestGame: Math.max(p.bestGame, n) })), []);
  const askAI = useCallback((prompt) => {
    setPending(prompt);
    setRoute({ name: 'chat', params: {} });
  }, []);
  const clearPending = useCallback(() => setPending(null), []);

  const c = dark ? darkPalette : light;
  const ctx = useMemo(
    () => ({ c, dark, go, progress, markDone, addAttempt, setBestGame, askAI, pending, clearPending }),
    [c, dark, go, progress, markDone, addAttempt, setBestGame, askAI, pending, clearPending]
  );

  const activeTab = route.name === 'lesson' ? 'learn' : route.name;
  let screen = null;
  if (route.name === 'home') screen = <Home />;
  else if (route.name === 'learn') screen = <Learn />;
  else if (route.name === 'lesson') screen = <Lesson key={route.params.id} id={route.params.id} />;
  else if (route.name === 'practice') screen = <Practice />;
  else if (route.name === 'challenge') screen = <Challenge />;
  else if (route.name === 'developer') screen = <Developer />;

  return (
    <AppContext.Provider value={ctx}>
      <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: topPad }}>
        <StatusBar style={dark ? 'light' : 'dark'} />

        {/* header */}
        <View style={{ borderBottomWidth: 1, borderBottomColor: c.border, backgroundColor: c.card }}>
          <View style={{ ...wrap, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 56 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="LimasKu, ke beranda" onPress={() => go('home')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="triangle" size={16} color="#fff" />
              </View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: c.text, letterSpacing: -0.3 }}>LimasKu</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pengembang"
                accessibilityState={{ selected: route.name === 'developer' }}
                onPress={() => go('developer')}
                style={{
                  minHeight: 44,
                  minWidth: 44,
                  paddingHorizontal: width >= 480 ? 12 : 0,
                  borderRadius: 22,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: route.name === 'developer' ? c.primarySoft : 'transparent',
                }}
              >
                <Ionicons name={route.name === 'developer' ? 'person-circle' : 'person-circle-outline'} size={24} color={route.name === 'developer' ? c.primary : c.text} />
                {width >= 480 ? (
                  <Text style={{ fontSize: 14, fontWeight: '700', color: route.name === 'developer' ? c.primary : c.text }}>Pengembang</Text>
                ) : null}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                onPress={toggleDark}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={22} color={c.text} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* konten: Chat tetap terpasang agar jawaban yang sedang diketik tidak terputus saat pindah tab */}
        <View style={{ flex: 1, minHeight: 0 }}>
          <View style={{ flex: 1, display: route.name === 'chat' ? 'flex' : 'none' }}>
            <Chat active={route.name === 'chat'} />
          </View>
          {route.name !== 'chat' ? <View style={{ flex: 1, minHeight: 0 }}>{screen}</View> : null}
        </View>

        {/* navigasi bawah */}
        <View style={{ borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.card, paddingBottom: bottomPad }}>
          <View style={{ ...wrap, flexDirection: 'row' }}>
            {TABS.map((t) => {
              const on = activeTab === t.name;
              return (
                <Pressable
                  key={t.name}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={t.label}
                  onPress={() => go(t.name)}
                  style={{ flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 2 }}
                >
                  <View style={{ width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.primarySoft : 'transparent' }}>
                    <Ionicons name={on ? t.iconOn : t.icon} size={22} color={on ? c.primary : c.sub} />
                  </View>
                  <Text style={{ fontSize: 11.5, fontWeight: on ? '800' : '600', color: on ? c.primary : c.sub }}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </AppContext.Provider>
  );
}
