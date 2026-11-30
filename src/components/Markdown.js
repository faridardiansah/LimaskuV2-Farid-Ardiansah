import React from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { useApp } from '../state';

const MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
});

// Jaga-jaga bila model tetap menulis LaTeX: ubah ke teks biasa yang mudah dibaca.
export function cleanMath(s = '') {
  return s
    .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
    .replace(/\$\$/g, '')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\approx/g, '≈')
    .replace(/\\pi/g, 'π')
    .replace(/\\left|\\right/g, '')
    .replace(/\\,|\\;|\\quad/g, ' ')
    .replace(/\^\{?2\}?(?!\d)/g, '²')
    .replace(/\^\{?3\}?(?!\d)/g, '³');
}

export function Inline({ text, style, selectable }) {
  const { c } = useApp();
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return (
    <Text selectable={selectable} style={style}>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) {
          return (
            <Text key={i} style={{ fontWeight: '700' }}>
              {p.slice(2, -2)}
            </Text>
          );
        }
        if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) {
          return (
            <Text key={i} style={{ fontFamily: MONO, fontSize: 14.5, backgroundColor: c.codeBg }}>
              {' ' + p.slice(1, -1) + ' '}
            </Text>
          );
        }
        if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) {
          return (
            <Text key={i} style={{ fontStyle: 'italic' }}>
              {p.slice(1, -1)}
            </Text>
          );
        }
        return p;
      })}
    </Text>
  );
}

function parse(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  const isTableRow = (l) => /^\s*\|.*\|\s*$/.test(l);
  const UL = /^(\s*)([-*•])\s+(.*)/;
  const OL = /^(\s*)(\d+)[.)]\s+(.*)/;
  while (i < lines.length) {
    const l = lines[i];
    if (/^\s*```/.test(l)) {
      const code = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      i++;
      out.push({ t: 'code', v: code.join('\n') });
      continue;
    }
    if (!l.trim()) {
      i++;
      continue;
    }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) {
      out.push({ t: 'h', n: m[1].length, v: m[2] });
      i++;
      continue;
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) {
      out.push({ t: 'hr' });
      i++;
      continue;
    }
    if (isTableRow(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(lines[i++]);
      out.push({
        t: 'table',
        rows: rows
          .filter((_, k) => k !== 1)
          .map((r) => r.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim())),
      });
      continue;
    }
    if (UL.test(l)) {
      const items = [];
      while (i < lines.length && (m = lines[i].match(UL))) {
        items.push({ lvl: Math.floor(m[1].length / 2), v: m[3] });
        i++;
      }
      out.push({ t: 'ul', items });
      continue;
    }
    if (OL.test(l)) {
      const items = [];
      while (i < lines.length && (m = lines[i].match(OL))) {
        items.push({ lvl: Math.floor(m[1].length / 2), n: m[2], v: m[3] });
        i++;
      }
      out.push({ t: 'ol', items });
      continue;
    }
    if (/^\s*>/.test(l)) {
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push({ t: 'quote', v: q.join('\n') });
      continue;
    }
    const p = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*(```|#{1,4}\s|[-*•]\s|\d+[.)]\s|>|\|)/.test(lines[i])
    ) {
      p.push(lines[i++]);
    }
    if (!p.length) {
      p.push(l); // pengaman agar tidak terjadi loop tak berujung
      i++;
    }
    out.push({ t: 'p', v: p.join('\n') });
  }
  return out;
}

export default function Md({ text, size = 16, selectable = true, color }) {
  const { c } = useApp();
  const fg = color || c.text;
  const body = { fontSize: size, lineHeight: size * 1.55, color: fg };
  const blocks = parse(cleanMath(text || ''));

  return (
    <View style={{ gap: size * 0.6, minWidth: 0 }}>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h':
            return (
              <Inline
                key={i}
                selectable={selectable}
                text={b.v}
                style={{ fontSize: size + (b.n === 1 ? 5 : b.n === 2 ? 3 : 1), fontWeight: '700', color: fg, lineHeight: (size + 6) * 1.35, marginTop: 4 }}
              />
            );
          case 'p':
            return <Inline key={i} selectable={selectable} text={b.v} style={body} />;
          case 'ul':
          case 'ol':
            return (
              <View key={i} style={{ gap: size * 0.3 }}>
                {b.items.map((it, k) => (
                  <View key={k} style={{ flexDirection: 'row', paddingLeft: it.lvl * 16 }}>
                    <Text style={[body, { width: 26, color: c.sub }]}>{b.t === 'ol' ? it.n + '.' : '•'}</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Inline selectable={selectable} text={it.v} style={body} />
                    </View>
                  </View>
                ))}
              </View>
            );
          case 'quote':
            return (
              <View key={i} style={{ borderLeftWidth: 3, borderLeftColor: c.primary, paddingLeft: 12 }}>
                <Inline selectable={selectable} text={b.v} style={[body, { color: c.sub }]} />
              </View>
            );
          case 'code':
            return (
              <View key={i} style={{ backgroundColor: c.codeBlock, borderRadius: 14, padding: 14 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <Text selectable={selectable} style={{ fontFamily: MONO, fontSize: 13.5, lineHeight: 20, color: '#E2E8F0' }}>
                    {b.v}
                  </Text>
                </ScrollView>
              </View>
            );
          case 'hr':
            return <View key={i} style={{ height: 1, backgroundColor: c.border, marginVertical: 4 }} />;
          case 'table':
            return (
              <ScrollView key={i} horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: 12, overflow: 'hidden' }}>
                  {b.rows.map((r, ri) => (
                    <View
                      key={ri}
                      style={{
                        flexDirection: 'row',
                        backgroundColor: ri === 0 ? c.primarySoft : 'transparent',
                        borderTopWidth: ri === 0 ? 0 : 1,
                        borderTopColor: c.border,
                      }}
                    >
                      {r.map((cell, ci) => (
                        <View key={ci} style={{ minWidth: 96, paddingHorizontal: 12, paddingVertical: 9 }}>
                          <Inline
                            text={cell}
                            selectable={selectable}
                            style={{ fontSize: size - 1.5, lineHeight: size * 1.3, color: fg, fontWeight: ri === 0 ? '700' : '400' }}
                          />
                        </View>
                      ))}
                    </View>
                  ))}
                </View>
              </ScrollView>
            );
          default:
            return null;
        }
      })}
    </View>
  );
}
