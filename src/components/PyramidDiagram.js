import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polygon, Line, Circle, Polyline, Text as SText } from 'react-native-svg';
import { useApp } from '../state';

// Limas persegi T.ABCD digambar dengan proyeksi miring.
// O = titik tengah alas (perpotongan diagonal), M = titik tengah rusuk AB.
// Segitiga T-O-M siku-siku di O, sehingga TM (tinggi sisi tegak) lebih panjang dari TO (tinggi limas).
const P = {
  T: [155, 38],
  A: [58, 212],
  B: [202, 212],
  C: [252, 172],
  D: [108, 172],
  O: [155, 192],
  M: [130, 212],
};
const pts = (...k) => k.map((n) => P[n].join(',')).join(' ');

const ALT =
  'Diagram limas persegi T.ABCD. Alas ABCD, puncak T, O titik tengah alas, M titik tengah rusuk AB. ' +
  'Tinggi limas adalah garis TO yang tegak lurus alas. Tinggi sisi tegak adalah garis TM pada sisi tegak TAB.';

function LegendItem({ color, dashed, label }) {
  const { c } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Svg width={36} height={10}>
        <Line x1={1} y1={5} x2={35} y2={5} stroke={color} strokeWidth={4} strokeDasharray={dashed ? '8 5' : undefined} strokeLinecap="round" />
      </Svg>
      <Text style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{label}</Text>
    </View>
  );
}

/**
 * highlight: 'none' | 'alas' | 'sisi' | 'rusuk' | 'titik' | 'tinggiLimas' | 'tinggiSisi' | 'heights'
 * hideLabels: sembunyikan huruf t / l dan legenda (dipakai pada soal/tantangan agar tidak membocorkan jawaban)
 */
export default function PyramidDiagram({ highlight = 'none', hideLabels = false, maxWidth = 380 }) {
  const { c } = useApp();
  const hl = Array.isArray(highlight) ? highlight : [highlight];
  const has = (k) => hl.includes(k) || (hl.includes('heights') && (k === 'tinggiLimas' || k === 'tinggiSisi'));

  const showTL = has('tinggiLimas');
  const showTS = has('tinggiSisi');
  const rusuk = has('rusuk');
  const edgeW = rusuk ? 4 : 2.2;
  const edgeC = rusuk ? c.primary : c.text;

  const E = (a, b, hidden) => (
    <Line
      key={a + b}
      x1={P[a][0]}
      y1={P[a][1]}
      x2={P[b][0]}
      y2={P[b][1]}
      stroke={hidden ? c.sub : edgeC}
      strokeWidth={hidden ? (rusuk ? 3 : 1.6) : edgeW}
      strokeDasharray={hidden ? '5 4' : undefined}
      strokeLinecap="round"
    />
  );

  const letter = (txt, x, y, anchor = 'middle', fill = c.sub) => (
    <SText key={txt} x={x} y={y} fontSize={14} fontWeight="bold" fill={fill} textAnchor={anchor}>
      {txt}
    </SText>
  );

  return (
    <View accessible accessibilityLabel={ALT} style={{ alignItems: 'center', gap: 10 }}>
      <View style={{ width: '100%', maxWidth }}>
        <Svg viewBox="0 0 300 250" style={{ width: '100%', aspectRatio: 300 / 250 }}>
          {/* alas dan sisi tegak (isi) */}
          <Polygon points={pts('A', 'B', 'C', 'D')} fill={c.primary} fillOpacity={has('alas') ? 0.35 : 0.07} />
          <Polygon points={pts('T', 'A', 'B')} fill={c.primary} fillOpacity={has('sisi') ? 0.35 : 0} />

          {/* rusuk tersembunyi (putus-putus) lalu rusuk terlihat */}
          {E('D', 'T', true)}
          {E('D', 'A', true)}
          {E('D', 'C', true)}
          {E('T', 'A')}
          {E('T', 'B')}
          {E('T', 'C')}
          {E('A', 'B')}
          {E('B', 'C')}

          {has('alas') && <Polygon points={pts('A', 'B', 'C', 'D')} fill="none" stroke={c.primary} strokeWidth={3.5} strokeLinejoin="round" />}
          {has('sisi') && <Polygon points={pts('T', 'A', 'B')} fill="none" stroke={c.primary} strokeWidth={3.5} strokeLinejoin="round" />}

          {/* garis bantu O–M pada alas */}
          {showTS && (
            <Line x1={P.O[0]} y1={P.O[1]} x2={P.M[0]} y2={P.M[1]} stroke={c.sub} strokeWidth={1.8} strokeDasharray="2 4" strokeLinecap="round" />
          )}

          {/* tinggi limas: putus-putus biru, tegak lurus alas di O */}
          {showTL && (
            <>
              <Line x1={P.T[0]} y1={P.T[1]} x2={P.O[0]} y2={P.O[1]} stroke={c.tl} strokeWidth={4.5} strokeDasharray="9 6" strokeLinecap="round" />
              <Polyline points="155,182 147.5,188 147.5,198" fill="none" stroke={c.tl} strokeWidth={2} />
              <Circle cx={P.O[0]} cy={P.O[1]} r={3.5} fill={c.tl} />
              {!hideLabels && (
                <SText x={168} y={118} fontSize={20} fontWeight="bold" fill={c.tl}>
                  t
                </SText>
              )}
            </>
          )}

          {/* tinggi sisi tegak: garis lurus oranye pada sisi TAB */}
          {showTS && (
            <>
              <Line x1={P.T[0]} y1={P.T[1]} x2={P.M[0]} y2={P.M[1]} stroke={c.ts} strokeWidth={4.5} strokeLinecap="round" />
              <Circle cx={P.M[0]} cy={P.M[1]} r={3.5} fill={c.ts} />
              {!hideLabels && (
                <SText x={124} y={130} fontSize={20} fontWeight="bold" fill={c.ts} textAnchor="end">
                  l
                </SText>
              )}
            </>
          )}

          {/* titik sudut */}
          {['T', 'A', 'B', 'C', 'D'].map((k) => (
            <Circle key={k} cx={P[k][0]} cy={P[k][1]} r={has('titik') ? 6.5 : 2.8} fill={has('titik') ? c.primary : c.text} />
          ))}

          {/* huruf titik */}
          {letter('T', 155, 27)}
          {letter('A', 44, 228)}
          {letter('B', 214, 230)}
          {letter('C', 266, 176)}
          {letter('D', 96, 166, 'end')}
          {showTL && !hideLabels && letter('O', 170, 202)}
          {showTS && !hideLabels && letter('M', 130, 230)}
        </Svg>
      </View>

      {!hideLabels && (showTL || showTS) && (
        <View style={{ gap: 6, alignSelf: 'flex-start' }}>
          {showTL && <LegendItem color={c.tl} dashed label="t = tinggi limas (tegak lurus alas)" />}
          {showTS && <LegendItem color={c.ts} label="l = tinggi sisi tegak (pada sisi TAB)" />}
        </View>
      )}
    </View>
  );
}
