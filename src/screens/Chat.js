import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { wrap } from '../theme';
import { T, Pulse } from '../components/ui';
import Md from '../components/Markdown';
import { streamChat, MODEL_NAME } from '../services/groq';
import { load, save, remove } from '../storage';

const KEY = 'limas:chat';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const SUGGESTIONS = [
  { icon: 'swap-vertical-outline', text: 'Apa beda tinggi limas dan tinggi sisi tegak?' },
  { icon: 'calculator-outline', text: 'Jelaskan cara menghitung volume limas langkah demi langkah' },
  { icon: 'shapes-outline', text: 'Hitung luas permukaan limas persegi dengan sisi alas 10 cm dan tinggi limas 12 cm' },
  { icon: 'help-circle-outline', text: 'Beri aku satu soal latihan limas tingkat menengah, jangan kasih jawabannya dulu' },
];

function Avatar({ size = 32 }) {
  const { c } = useApp();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="triangle" size={size * 0.5} color="#fff" />
    </View>
  );
}

function IconBtn({ name, label, onPress }) {
  const { c } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? c.border : 'transparent' })}
    >
      <Ionicons name={name} size={18} color={c.sub} />
    </Pressable>
  );
}

function Message({ m, streaming, isLast, onRegenerate }) {
  const { c } = useApp();
  const [copied, setCopied] = useState(false);

  if (m.role === 'user') {
    return (
      <View style={{ alignItems: 'flex-end', paddingHorizontal: 16, marginVertical: 8 }}>
        <View style={{ backgroundColor: c.userBubble, borderRadius: 22, borderBottomRightRadius: 8, paddingHorizontal: 16, paddingVertical: 10, maxWidth: '86%' }}>
          <Text selectable style={{ fontSize: 16, lineHeight: 24, color: c.text }}>
            {m.content}
          </Text>
        </View>
      </View>
    );
  }

  const copy = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(m.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    } catch (e) {}
  };

  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginVertical: 10 }}>
      <Avatar />
      <View style={{ flex: 1, minWidth: 0 }}>
        {m.content ? <Md text={m.content} /> : streaming ? <Pulse /> : null}
        {streaming && m.content ? <Pulse n={1} size={9} color={c.text} /> : null}

        {m.error ? (
          <View style={{ marginTop: 8, backgroundColor: c.badSoft, borderRadius: 14, padding: 12, flexDirection: 'row', gap: 10 }}>
            <Ionicons name="alert-circle" size={20} color={c.bad} />
            <Text style={{ flex: 1, color: c.bad, fontSize: 14.5, lineHeight: 21 }}>{m.error}</Text>
          </View>
        ) : null}

        {!streaming && (m.content || m.error) ? (
          <View style={{ flexDirection: 'row', gap: 2, marginTop: 6, marginLeft: -8 }}>
            {m.content ? <IconBtn name={copied ? 'checkmark' : 'copy-outline'} label="Salin jawaban" onPress={copy} /> : null}
            {isLast ? <IconBtn name="refresh" label="Buat ulang jawaban" onPress={onRegenerate} /> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Empty({ onPick }) {
  const { c } = useApp();
  return (
    <View style={{ alignItems: 'center', paddingTop: 36, paddingHorizontal: 20, gap: 8 }}>
      <Avatar size={56} />
      <T v="title" style={{ textAlign: 'center', marginTop: 8 }}>Ada yang bisa aku bantu soal limas?</T>
      <T v="sub" style={{ textAlign: 'center', maxWidth: 380 }}>Tanya konsep, minta contoh soal, atau cek langkah hitunganmu.</T>
      <View style={{ width: '100%', gap: 10, marginTop: 18 }}>
        {SUGGESTIONS.map((s) => (
          <Pressable
            key={s.text}
            accessibilityRole="button"
            onPress={() => onPick(s.text)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: pressed ? c.primarySoft : c.card,
              borderRadius: 18,
              paddingHorizontal: 16,
              paddingVertical: 14,
            })}
          >
            <Ionicons name={s.icon} size={20} color={c.primary} />
            <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, color: c.text }}>{s.text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function Chat({ active }) {
  const { c, pending, clearPending } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [inH, setInH] = useState(24);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const msgsRef = useRef([]);
  const busyRef = useRef(false);
  const abortRef = useRef(null);
  const scrollRef = useRef(null);
  const stick = useRef(true);
  const sendRef = useRef(null);

  useEffect(() => {
    msgsRef.current = messages;
  }, [messages]);

  useEffect(() => {
    (async () => {
      const saved = await load(KEY, []);
      if (Array.isArray(saved)) setMessages(saved);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (loaded && !busy) save(KEY, messages.filter((m) => m.content).slice(-60));
  }, [messages, busy, loaded]);

  const run = useCallback(async (history, botId) => {
    busyRef.current = true;
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let acc = '';
    try {
      await streamChat(
        history.slice(-14).map(({ role, content }) => ({ role, content })),
        {
          signal: ctrl.signal,
          onToken: (t) => {
            acc += t;
            setMessages((ms) => ms.map((m) => (m.id === botId ? { ...m, content: acc } : m)));
          },
        }
      );
      if (!acc) {
        setMessages((ms) => ms.map((m) => (m.id === botId ? { ...m, error: 'AI tidak mengirim jawaban. Coba buat ulang jawaban.' } : m)));
      }
    } catch (e) {
      if (e.name === 'AbortError') {
        if (!acc) setMessages((ms) => ms.filter((m) => m.id !== botId));
      } else {
        setMessages((ms) => ms.map((m) => (m.id === botId ? { ...m, content: acc, error: e.message || 'Terjadi kesalahan.' } : m)));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
      abortRef.current = null;
    }
  }, []);

  const send = useCallback(
    async (raw) => {
      const text = (typeof raw === 'string' ? raw : input).trim();
      if (!text || busyRef.current) return;
      setInput('');
      setInH(24);
      const userMsg = { id: uid(), role: 'user', content: text };
      const bot = { id: uid(), role: 'assistant', content: '' };
      const base = [...msgsRef.current.filter((m) => m.content), userMsg];
      stick.current = true;
      setMessages([...base, bot]);
      await run(base, bot.id);
    },
    [input, run]
  );
  sendRef.current = send;

  const regenerate = useCallback(() => {
    if (busyRef.current) return;
    const base = [...msgsRef.current];
    while (base.length && base[base.length - 1].role === 'assistant') base.pop();
    if (!base.length) return;
    const bot = { id: uid(), role: 'assistant', content: '' };
    stick.current = true;
    setMessages([...base, bot]);
    run(base, bot.id);
  }, [run]);

  const stop = () => abortRef.current && abortRef.current.abort();

  const newChat = () => {
    if (abortRef.current) abortRef.current.abort();
    setMessages([]);
    remove(KEY);
  };

  // Pertanyaan yang dikirim dari layar lain (mis. "Tanya Tutor AI" dari Latihan)
  useEffect(() => {
    if (active && pending && loaded && !busyRef.current) {
      const p = pending;
      clearPending();
      sendRef.current(p);
    }
  }, [active, pending, loaded]);

  const onKeyPress = (e) => {
    const ev = e.nativeEvent;
    if (Platform.OS === 'web' && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const canSend = input.trim().length > 0;
  const lastId = messages.length ? messages[messages.length - 1].id : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* bilah atas chat */}
      <View style={{ ...wrap, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
          <Avatar size={30} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: c.text }}>Tutor Limas AI</Text>
            <Text numberOfLines={1} style={{ fontSize: 12, color: c.sub }}>
              {MODEL_NAME} · Groq
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chat baru"
          onPress={newChat}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            minHeight: 40,
            paddingHorizontal: 14,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: c.border,
            backgroundColor: pressed ? c.primarySoft : c.card,
          })}
        >
          <Ionicons name="create-outline" size={18} color={c.text} />
          <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>Chat baru</Text>
        </Pressable>
      </View>

      {/* daftar pesan */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={50}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          stick.current = contentSize.height - (contentOffset.y + layoutMeasurement.height) < 90;
        }}
        onContentSizeChange={() => {
          if (stick.current && scrollRef.current) scrollRef.current.scrollToEnd({ animated: false });
        }}
      >
        <View style={{ ...wrap, paddingBottom: 12 }}>
          {messages.length === 0 ? (
            <Empty onPick={(t) => send(t)} />
          ) : (
            messages.map((m) => (
              <Message key={m.id} m={m} streaming={busy && m.id === lastId && m.role === 'assistant'} isLast={m.id === lastId && m.role === 'assistant'} onRegenerate={regenerate} />
            ))
          )}
        </View>
      </ScrollView>

      {/* kotak tulis */}
      <View style={{ ...wrap, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            gap: 8,
            backgroundColor: c.composer,
            borderRadius: 28,
            borderWidth: 1,
            borderColor: c.border,
            paddingLeft: 18,
            paddingRight: 8,
            paddingVertical: 8,
          }}
        >
          <TextInput
            value={input}
            onChangeText={setInput}
            onKeyPress={onKeyPress}
            onContentSizeChange={(e) => setInH(Math.min(140, Math.max(24, e.nativeEvent.contentSize.height)))}
            placeholder="Tanyakan sesuatu tentang limas…"
            placeholderTextColor={c.sub}
            multiline
            blurOnSubmit={false}
            style={{ flex: 1, height: inH, fontSize: 16, color: c.text, paddingVertical: 0, marginBottom: 6, marginTop: 6 }}
          />
          {busy ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hentikan jawaban"
              onPress={stop}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="square" size={14} color={c.bg} />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kirim"
              disabled={!canSend}
              onPress={() => send()}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: canSend ? c.text : c.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="arrow-up" size={20} color={canSend ? c.bg : c.sub} />
            </Pressable>
          )}
        </View>
        <Text style={{ textAlign: 'center', fontSize: 11.5, color: c.sub, marginTop: 6 }}>AI bisa keliru. Periksa kembali jawaban penting.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}
