// Kanamura charts, redrawn in English from the case study's verified figures
// (vocabulary audit report and BiwaHoshiRamp.Default). Plain SVG in the site
// palette, like BalanceCharts.

const VOCAB = [
  { label: 'Source entries', value: 864 },
  { label: 'Unique readings', value: 821 },
  { label: 'Representable', value: 651, note: '≈79.3% with 71 drawable kana', key: true },
  { label: '2–3 kana long', value: 434, sub: true },
  { label: '4–6 kana long', value: 184, sub: true },
];

export function VocabChart() {
  const W = 900;
  const L = 170;
  const R = 70;
  const row = 46;
  const H = VOCAB.length * row + 20;
  const x = (v: number) => (v / 864) * (W - L - R);
  return (
    <figure className="bc">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="kv-title kv-desc">
        <title id="kv-title">From source vocabulary to representable words</title>
        <desc id="kv-desc">864 source entries, 821 unique readings, 651 representable with the 71 drawable kana; of those, 434 are 2–3 kana long and 184 are 4–6 kana long.</desc>
        {VOCAB.map((d, i) => {
          const y = 10 + i * row;
          const fill = d.key ? '#c8a96e' : d.sub ? '#8fd19e' : '#aaa6cc';
          return (
            <g key={d.label}>
              <text x={L - 12} y={y + 17} textAnchor="end" className={d.sub ? 'bc-tick' : 'bc-run'}>{d.sub ? `↳ ${d.label}` : d.label}</text>
              <rect x={L} y={y + 4} width={x(d.value)} height={24} rx={4} fill={fill} opacity={d.sub ? 0.85 : 1} />
              <text x={L + x(d.value) + 8} y={y + 21} className="bc-note">{d.value}</text>
              {d.note && <text x={L + x(d.value) + 48} y={y + 21} className="bc-tick">{d.note}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption>
        The audit crossed a beginner (N5) word list with the kana the game can recognise. 651 words can be drawn with the
        current inventory; the length groups are subsets of those 651, not extra words.
      </figcaption>
    </figure>
  );
}

// Three rounds: answers among visible pieces (3 of 6, 2 of 8, 1 of 10).
const RAMP = [
  { round: 1, answers: 3, pieces: 6 },
  { round: 2, answers: 2, pieces: 8 },
  { round: 3, answers: 1, pieces: 10 },
];

export function BiwaRamp() {
  const W = 900;
  const H = 190;
  const col = W / 3;
  const cell = 34;
  const gap = 8;
  return (
    <figure className="bc">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="kb-title kb-desc">
        <title id="kb-title">Biwa Hōshi default difficulty ramp</title>
        <desc id="kb-desc">Round 1: 3 correct answers among 6 pieces. Round 2: 2 among 8. Round 3: 1 among 10. Two rounds must be cleared to complete the event.</desc>
        {RAMP.map((r, i) => {
          const perRow = 5;
          const rows = Math.ceil(r.pieces / perRow);
          const gw = Math.min(r.pieces, perRow) * (cell + gap) - gap;
          const x0 = i * col + (col - gw) / 2;
          const y0 = 60 + (2 - rows) * (cell + gap) / 2;
          return (
            <g key={r.round}>
              <text x={i * col + col / 2} y={26} textAnchor="middle" className="bc-run">Round {r.round}</text>
              <text x={i * col + col / 2} y={46} textAnchor="middle" className="bc-tick">{r.answers} correct among {r.pieces}</text>
              {Array.from({ length: r.pieces }, (_, k) => (
                <rect
                  key={k}
                  x={x0 + (k % perRow) * (cell + gap)}
                  y={y0 + Math.floor(k / perRow) * (cell + gap)}
                  width={cell}
                  height={cell}
                  rx={6}
                  fill={k < r.answers ? '#8fd19e' : 'rgba(239,233,223,0.08)'}
                  stroke={k < r.answers ? '#8fd19e' : 'rgba(239,233,223,0.3)'}
                />
              ))}
              {i < 2 && <text x={(i + 1) * col} y={100} textAnchor="middle" className="bc-run" fill="#c8a96e">→</text>}
            </g>
          );
        })}
        <text x={W / 2} y={H - 12} textAnchor="middle" className="bc-tick">Pass 2 of 3 rounds to complete the event</text>
      </svg>
      <figcaption>
        Fewer right answers hide among more pieces each round. Green marks the answers to show the ratio; players see no
        such hint. The ramp is data, so it can be retuned without touching the board.
      </figcaption>
    </figure>
  );
}
