import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, ScrollView, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../state';
import { wrap } from '../theme';

export function Screen({ children, gap = 14 }) {
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 28 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={{ ...wrap, padding: 16, gap }}>{children}</View>
    </ScrollView>
  );
}

export function T({ v = 'body', style, children, ...rest }) {
  const { c } = useApp();
  const styles = {
    title: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: c.text, letterSpacing: -0.4 },
    h2: { fontSize: 19, lineHeight: 26, fontWeight: '700', color: c.text },
    body: { fontSize: 16, lineHeight: 24, color: c.text },
    sub: { fontSize: 14, lineHeight: 20, color: c.sub },
    label: { fontSize: 12, fontWeight: '700', color: c.sub, letterSpacing: 0.8, textTransform: 'uppercase' },
  };
  return (
    <Text {...rest} style={[styles[v], style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }) {
  const { c } = useApp();
  const base = { backgroundColor: c.card, borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 16 };
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [base, { opacity: pressed ? 0.88 : 1 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

export function Btn({ title, onPress, icon, v = 'primary', disabled, style, small, color }) {
  const { c } = useApp();
  const bg = v === 'primary' ? color || c.primary : v === 'soft' ? c.primarySoft : v === 'white' ? '#FFFFFF' : 'transparent';
  const fg = v === 'primary' ? '#FFFFFF' : v === 'white' ? '#3730A3' : v === 'ghost' ? c.text : c.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: small ? 44 : 52,
          paddingHorizontal: 20,
          borderRadius: 16,
          backgroundColor: bg,
          borderWidth: v === 'ghost' ? 1.5 : 0,
          borderColor: c.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '700', fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, color }) {
  const { c } = useApp();
  const tint = color || c.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: 16,
        borderRadius: 22,
        justifyContent: 'center',
        backgroundColor: active ? tint : c.card,
        borderWidth: 1.5,
        borderColor: active ? tint : c.border,
      }}
    >
      <Text style={{ fontSize: 15, fontWeight: '700', color: active ? '#FFFFFF' : c.text }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color, height = 8, track }) {
  const { c } = useApp();
  const pct = Math.max(0, Math.min(1, value || 0)) * 100;
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track || c.border, overflow: 'hidden' }}>
      <View style={{ width: pct + '%', height: '100%', borderRadius: height, backgroundColor: color || c.primary }} />
    </View>
  );
}

export function Callout({ children, icon = 'bulb-outline', tone = 'primary' }) {
  const { c } = useApp();
  const map = {
    primary: [c.primarySoft, c.primary],
    ok: [c.okSoft, c.ok],
    bad: [c.badSoft, c.bad],
    ts: [c.tsSoft, c.ts],
  };
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', gap: 12, backgroundColor: bg, borderRadius: 16, padding: 14, alignItems: 'flex-start' }}>
      <Ionicons name={icon} size={22} color={fg} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
    </View>
  );
}

// Titik berdenyut (indikator "sedang berpikir/mengetik")
export function Pulse({ n = 3, size = 8, color }) {
  const { c } = useApp();
  const a = useRef(new Animated.Value(0.3)).current;
  const b = useRef(new Animated.Value(0.3)).current;
  const d = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const nd = Platform.OS !== 'web';
    const loops = [a, b, d].slice(0, n).map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(v, { toValue: 1, duration: 380, useNativeDriver: nd }),
          Animated.timing(v, { toValue: 0.3, duration: 380, useNativeDriver: nd }),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [n]);
  return (
    <View style={{ flexDirection: 'row', gap: 5, paddingVertical: 6 }}>
      {[a, b, d].slice(0, n).map((v, i) => (
        <Animated.View key={i} style={{ width: size, height: size, borderRadius: size, backgroundColor: color || c.sub, opacity: v }} />
      ))}
    </View>
  );
}
