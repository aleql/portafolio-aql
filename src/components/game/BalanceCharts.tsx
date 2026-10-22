import { useMemo, useState } from 'react';
import balance from '../../data/claws-balance.json';

// Charts drawn from the Claws & Cue Balls balance study (src/data/claws-balance.json,
// exported from the thesis data). Plain SVG so they inherit the site palette
// and stay crisp at any size.

type Profile = 'Novato' | 'Intermedio' | 'Experto';

interface Table {
  name: string;
  intensity: number;
  target: number;
  shots: number;
  balls: number;
  win: Partial<Record<Profile, number>>;
}

interface Run {
  id: string;
  theme: string;
  boss: string;
  tables: Table[];
}

const runs = balance.runs as Run[];

const PROFILES: { key: Profile; label: string; color: string; dash?: string }[] = [
  { key: 'Novato', label: 'Beginner', color: '#d9737b' },
  { key: 'Intermedio', label: 'Intermediate', color: '#c8a96e', dash: '5 4' },
  { key: 'Experto', label: 'Expert', color: '#8fd19e', dash: '1.5 3' },
];

// Shared chart frame: margins, gridlines, axis labels.
const W = 900;
const M = { top: 28, right: 20, bottom: 40, left: 48 };

function Grid({ h, ticks, max, fmt }: { h: number; ticks: number[]; max: number; fmt: (v: number) => string }) {
  const y = (v: number) => M.top + (1 - v / max) * (h - M.top - M.bottom);
  return (
    <g>
      {ticks.map(t => (
        <g key={t}>
          <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="rgba(170,166,204,0.18)" />
          <text x={M.left - 10} y={y(t)} dy="0.35em" textAnchor="end" className="bc-tick">{fmt(t)}</text>
        </g>
      ))}
    </g>
  );
}

export function IntensityChart() {
  const H = 320;
  const all = useMemo(() => runs.flatMap(r => r.tables.map(t => ({ ...t, run: r }))), []);
  const n = all.length;
  const x = (i: number) => M.left + (i / (n - 1)) * (W - M.left - M.right);
  const y = (v: number) => M.top + (1 - v / 10) * (H - M.top - M.bottom);
  const line = all.map((t, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(t.intensity).toFixed(1)}`).join(' ');
  const area = `${line} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  // Band per run, with the boss (last table) marked.
  let start = 0;
  const bands = runs.map((r, ri) => {
    const s = start;
    start += r.tables.length;
    return { r, s, e: start - 1, shade: ri % 2 === 1 };
  });

  return (
    <figure className="bc">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="bc-int-title bc-int-desc">
        <title id="bc-int-title">Designed intensity across the campaign</title>
        <desc id="bc-int-desc">
          {n} tables in play order. Each run ends on a boss table ({bands.slice(1).map(b => `${b.r.boss} ${b.r.tables[b.r.tables.length - 1].intensity}`).join(', ')})
          and the next run starts below the previous boss.
        </desc>
        {bands.map(b => b.shade && (
          <rect key={b.r.id} x={x(b.s) - 4} y={M.top} width={x(b.e) - x(b.s) + 8} height={H - M.top - M.bottom} fill="rgba(170,166,204,0.06)" />
        ))}
        <Grid h={H} ticks={[0, 2, 4, 6, 8, 10]} max={10} fmt={v => String(v)} />
        <path d={area} fill="rgba(200,169,110,0.12)" />
        <path d={line} fill="none" stroke="#c8a96e" strokeWidth={2.5} strokeLinejoin="round" />
        {bands.map(b => {
          const mid = (x(b.s) + x(b.e)) / 2;
          const boss = b.r.tables[b.r.tables.length - 1];
          return (
            <g key={b.r.id}>
              <text x={mid} y={M.top - 10} textAnchor="middle" className="bc-run">{b.r.id === 'Tutorial' ? 'Tutorial' : b.r.boss}</text>
              {b.r.id !== 'Tutorial' && (
                <>
                  <circle cx={x(b.e)} cy={y(boss.intensity)} r={5.5} fill="#efe9df" stroke="#15141f" strokeWidth={2} />
                  <text x={x(b.e)} y={y(boss.intensity) - 12} textAnchor="middle" className="bc-note">boss {boss.intensity}</text>
                </>
              )}
            </g>
          );
        })}
        <text x={M.left} y={H - 10} className="bc-axis">Tables in play order →</text>
        <text transform={`translate(14 ${H / 2}) rotate(-90)`} textAnchor="middle" className="bc-axis">Intensity (1–10)</text>
      </svg>
      <figcaption>
        Designed intensity of all {n} tables in play order. Each run ramps up to its boss, and the next run starts
        below the previous boss so the player gets a breather before the climb.
      </figcaption>
    </figure>
  );
}

export function WinRateChart() {
  const campaign = runs.filter(r => r.id !== 'Tutorial');
  const [sel, setSel] = useState(campaign[0].id);
  const run = campaign.find(r => r.id === sel)!;
  const H = 300;
  const n = run.tables.length;
  const x = (i: number) => M.left + (i / (n - 1)) * (W - M.left - M.right);
  const y = (v: number) => M.top + (1 - v) * (H - M.top - M.bottom);
  const boss = run.tables[n - 1];

  return (
    <figure className="bc">
      <div className="bc-tabs" role="tablist" aria-label="Run">
        {campaign.map(r => (
          <button
            key={r.id}
            role="tab"
            aria-selected={r.id === sel}
            className={r.id === sel ? 'active' : ''}
            onClick={() => setSel(r.id)}
          >
            {r.boss} <span>· {r.theme}</span>
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="bc-win-title bc-win-desc">
        <title id="bc-win-title">Simulated win chance per table, {run.boss} run</title>
        <desc id="bc-win-desc">
          {PROFILES.map(p => `${p.label}: boss ${Math.round((boss.win[p.key] ?? 0) * 100)}%`).join('; ')}.
        </desc>
        <Grid h={H} ticks={[0, 0.25, 0.5, 0.75, 1]} max={1} fmt={v => `${Math.round(v * 100)}%`} />
        {run.tables.map((t, i) => (
          <text key={t.name} x={x(i)} y={H - M.bottom + 18} textAnchor="middle" className="bc-tick">
            {i === n - 1 ? 'Boss' : i + 1}
          </text>
        ))}
        {PROFILES.map(p => {
          const d = run.tables.map((t, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(t.win[p.key] ?? 0).toFixed(1)}`).join(' ');
          return (
            <g key={p.key}>
              <path d={d} fill="none" stroke={p.color} strokeWidth={2.5} strokeDasharray={p.dash} strokeLinejoin="round" />
              {run.tables.map((t, i) => (
                <circle key={i} cx={x(i)} cy={y(t.win[p.key] ?? 0)} r={3} fill={p.color} />
              ))}
              <text x={W - M.right} y={y(boss.win[p.key] ?? 0)} dx={-8} dy={p.key === 'Intermedio' ? -10 : 16} textAnchor="end" className="bc-note">
                {Math.round((boss.win[p.key] ?? 0) * 100)}%
              </text>
            </g>
          );
        })}
        <text x={M.left} y={H - 4} className="bc-axis">Table in the run →</text>
      </svg>
      <ul className="bc-legend">
        {PROFILES.map(p => (
          <li key={p.key}>
            <svg width="30" height="10" aria-hidden><line x1="0" x2="30" y1="5" y2="5" stroke={p.color} strokeWidth={3} strokeDasharray={p.dash} /></svg>
            {p.label}
          </li>
        ))}
      </ul>
      <figcaption>
        Chance of clearing each table for three simulated player profiles (2,000 attempts per table). The boss table
        is the run's skill check: {Math.round((boss.win.Novato ?? 0) * 100)}% for a beginner, {Math.round((boss.win.Intermedio ?? 0) * 100)}% for an intermediate player.
      </figcaption>
    </figure>
  );
}

export function SlotsDiagram() {
  // Proportions follow the thesis plan: head column to 37 % of the length,
  // centre to 70 %, rows split at 42 % and 65 %; the rack sits in C2.
  const T = { x: 70, y: 40, w: 760, h: 380 };
  const px = (f: number) => T.x + f * T.w;
  const py = (f: number) => T.y + f * T.h;
  const pockets: [number, number][] = [[px(0), py(0)], [px(0.5), py(0) - 4], [px(1), py(0)], [px(0), py(1)], [px(0.5), py(1) + 4], [px(1), py(1)]];
  const rack = { x: px(0.6), y: py(0.5) };
  const labels: [string, number, number][] = [
    ['H1', 0.19, 0.16], ['C1', 0.62, 0.16], ['F1', 0.85, 0.16],
    ['H2', 0.07, 0.53], ['F2', 0.85, 0.53],
    ['H3', 0.19, 0.86], ['C3', 0.62, 0.86], ['F3', 0.85, 0.86],
  ];
  return (
    <figure className="bc">
      <svg viewBox="0 0 900 500" role="img" aria-labelledby="bc-slot-title bc-slot-desc">
        <title id="bc-slot-title">Master table plan with nine hazard slots</title>
        <desc id="bc-slot-desc">The table is split into head, centre and foot columns and three rows, giving slots H1 to F3. Hazard groups declare the slots they use; two groups sharing a slot never spawn together, and no group uses C2, where the rack sits. Pockets keep a clear radius and the break lane starts empty.</desc>
        <rect x={T.x} y={T.y} width={T.w} height={T.h} rx={6} fill="#1f3b33" stroke="#c8a96e" strokeWidth={2} />
        <rect x={px(0.16)} y={py(0.39)} width={px(0.53) - px(0.16)} height={py(0.62) - py(0.39)} fill="rgba(239,233,223,0.08)" stroke="rgba(239,233,223,0.3)" strokeDasharray="4 4" />
        {[0.372, 0.704].map(f => <line key={f} x1={px(f)} x2={px(f)} y1={T.y} y2={T.y + T.h} stroke="rgba(239,233,223,0.3)" strokeDasharray="6 6" />)}
        {[0.417, 0.65].map(f => <line key={f} x1={T.x} x2={T.x + T.w} y1={py(f)} y2={py(f)} stroke="rgba(239,233,223,0.3)" strokeDasharray="6 6" />)}
        {[pockets[0], pockets[2], pockets[3], pockets[5]].map(([x, y], i) => (
          <line key={i} x1={x} y1={y} x2={rack.x} y2={rack.y} stroke="#8fd19e" strokeWidth={2} opacity={0.75} />
        ))}
        {pockets.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={58} fill="none" stroke="#d9737b" strokeDasharray="5 5" opacity={0.8} />
            <circle cx={x} cy={y} r={16} fill="#15141f" stroke="#c8a96e" />
          </g>
        ))}
        {labels.map(([lab, fx, fy]) => (
          <text key={lab} x={px(fx)} y={py(fy)} dy="0.35em" textAnchor="middle" className="bc-slot">{lab}</text>
        ))}
        <text x={rack.x + 8} y={py(0.6)} dy="1em" textAnchor="middle" className="bc-slot bc-slot-ban">C2 · rack</text>
        <circle cx={px(0.16)} cy={rack.y} r={10} fill="#efe9df" />
        {[[-17, 0], [0, -10], [0, 10], [17, -20], [17, 0], [17, 20]].map(([dx, dy], i) => (
          <circle key={i} cx={rack.x + dx} cy={rack.y + dy} r={8} fill="#c8a96e" stroke="#15141f" />
        ))}
        <g className="bc-legend-svg" transform="translate(70 486)">
          <rect x={0} y={-10} width={22} height={12} fill="rgba(239,233,223,0.08)" stroke="rgba(239,233,223,0.3)" strokeDasharray="3 3" />
          <text x={30} y={0}>Break lane, empty at start</text>
          <line x1={250} x2={280} y1={-4} y2={-4} stroke="#8fd19e" strokeWidth={2} />
          <text x={288} y={0}>Long-shot lanes</text>
          <circle cx={440} cy={-4} r={8} fill="none" stroke="#d9737b" strokeDasharray="3 3" />
          <text x={456} y={0}>Clear radius around each pocket</text>
        </g>
      </svg>
      <figcaption>
        The master plan every handcrafted layout is built on: nine slots split into head (H), centre (C) and foot (F).
        Hazard groups declare their slots, and two groups sharing a slot never appear together. C2 always holds the rack.
      </figcaption>
    </figure>
  );
}
