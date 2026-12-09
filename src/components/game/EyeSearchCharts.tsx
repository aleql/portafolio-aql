// Eye-Search charts, redrawn from the figures in chapter 6 of my MSc thesis
// (University of Chile, 2022). Plain SVG in the site palette, like BalanceCharts.

const W = 900;
const M = { top: 24, right: 20, bottom: 44, left: 52 };
const GOLD = '#c8a96e';
const LAV = '#aaa6cc';
const GRID = 'rgba(170,166,204,0.18)';

// Legend swatch as a span: `.bc svg` is stretched to full width, which would
// squeeze the label.
function Swatch({ color, opacity = 1 }: { color: string; opacity?: number }) {
  return <span aria-hidden style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: color, opacity }} />;
}

// Mean Crowded Desk reaction time (s) per assessment, read from the thesis
// figure to 0.1 s. The affected-side drop (5.2 → 2.9 s) is the 44% reported.
const REACTION = [
  { stage: 'Baseline', sub: 'T0', affected: 5.2, unaffected: 4.0 },
  { stage: 'After 400 searches', sub: 'T1', affected: 4.0, unaffected: 3.7 },
  { stage: 'After 800 searches', sub: 'T2', affected: 2.9, unaffected: 4.0 },
];

export function ReactionChart() {
  const H = 320;
  const max = 6;
  const y = (v: number) => M.top + (1 - v / max) * (H - M.top - M.bottom);
  const colW = (W - M.left - M.right) / REACTION.length;
  const bar = 64;
  return (
    <figure className="bc">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="er-title er-desc">
        <title id="er-title">Crowded Desk reaction time by side and assessment</title>
        <desc id="er-desc">
          Affected side: 5.2 seconds at baseline, 4.0 after 400 searches, 2.9 after 800. Unaffected side: 4.0, 3.7 and 4.0 seconds.
        </desc>
        {[0, 2, 4, 6].map(t => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={M.left - 10} y={y(t)} dy="0.35em" textAnchor="end" className="bc-tick">{t} s</text>
          </g>
        ))}
        {REACTION.map((d, i) => {
          const cx = M.left + colW * i + colW / 2;
          return (
            <g key={d.sub}>
              {([['affected', GOLD, -1], ['unaffected', LAV, 1]] as const).map(([key, fill, side]) => {
                const v = d[key];
                const x = cx + (side < 0 ? -bar - 4 : 4);
                return (
                  <g key={key}>
                    <rect x={x} y={y(v)} width={bar} height={y(0) - y(v)} rx={4} fill={fill} />
                    <text x={x + bar / 2} y={y(v) - 8} textAnchor="middle" className="bc-note">{v.toFixed(1)}</text>
                  </g>
                );
              })}
              <text x={cx} y={H - 22} textAnchor="middle" className="bc-run">{d.stage}</text>
              <text x={cx} y={H - 6} textAnchor="middle" className="bc-tick">{d.sub}</text>
            </g>
          );
        })}
      </svg>
      <ul className="bc-legend">
        <li><Swatch color={GOLD} />Affected (blind) side</li>
        <li><Swatch color={LAV} />Unaffected side</li>
      </ul>
      <figcaption>
        Mean time to find the target object in the Crowded Desk test, for the patients with a clear one-sided hemianopia
        and no neglect who reached the third assessment (about ten). The blind side gets faster at each assessment while
        the seeing side stays flat. Values read from the thesis figure; the spread between patients was wide.
      </figcaption>
    </figure>
  );
}

// Patients with logged activity on each therapy day in the three-month study,
// as labelled on the thesis figure. Day numbering and assessment markers
// follow that figure (day 0 is the first day).
const ACTIVE = [123, 107, 95, 82, 69, 59, 52, 50, 46, 40, 37, 33, 30, 29, 27, 27, 25, 25, 24, 22, 21, 20, 19, 19, 18, 17, 16, 13];
const ASSESSMENT_DAYS = [0, 14, 21, 27];

export function ActiveDaysChart() {
  const H = 300;
  const max = 130;
  const n = ACTIVE.length;
  const y = (v: number) => M.top + (1 - v / max) * (H - M.top - M.bottom);
  const step = (W - M.left - M.right) / n;
  const bw = step * 0.68;
  const x = (i: number) => M.left + step * i + (step - bw) / 2;
  const labelled = new Set([0, 7, 14, 21, 27]);
  return (
    <figure className="bc">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="ed-title ed-desc">
        <title id="ed-title">Patients active on each therapy day</title>
        <desc id="ed-desc">
          123 patients were active on the first day, 50 on day 7, 27 on day 14, 20 on day 21 and 13 on the last day of the
          28-day plan.
        </desc>
        {[0, 40, 80, 120].map(t => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={M.left - 10} y={y(t)} dy="0.35em" textAnchor="end" className="bc-tick">{t}</text>
          </g>
        ))}
        {ACTIVE.map((v, i) => {
          const assess = ASSESSMENT_DAYS.includes(i);
          return (
            <g key={i}>
              <rect x={x(i)} y={y(v)} width={bw} height={y(0) - y(v)} rx={2} fill={assess ? GOLD : LAV} opacity={assess ? 1 : 0.8} />
              {labelled.has(i) && (
                <>
                  <text x={x(i) + bw / 2} y={y(v) - 7} textAnchor="middle" className="bc-note">{v}</text>
                  <text x={x(i) + bw / 2} y={H - 26} textAnchor="middle" className="bc-tick">{i}</text>
                </>
              )}
            </g>
          );
        })}
        <text x={M.left} y={H - 6} className="bc-axis">Therapy day →</text>
      </svg>
      <ul className="bc-legend">
        <li><Swatch color={GOLD} />Assessment day</li>
        <li><Swatch color={LAV} opacity={0.8} />Training day</li>
      </ul>
      <figcaption>
        Patients with logged activity on each day of the 28-day plan during the first three months after launch. The
        steepest loss is in the first week. On most days, patients who were active averaged between half an hour and an
        hour and a half, above the recommended 20–40 minutes, with shorter sessions on assessment days.
      </figcaption>
    </figure>
  );
}
