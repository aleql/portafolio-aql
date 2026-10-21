import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { easeOut, FIGHT_END, FIGHT_START, seg } from './route';
import type { Project } from '../data/portfolio';

// One stage of the encounter build-up: fades in over [a, b] of the
// transition, sliding from (dx, dy) and optionally scaling up. With motion
// off, stages only fade.
function stage(t: number, a: number, b: number, still: boolean, dx = 0, dy = 0, scale = 1): CSSProperties {
  const e = easeOut(seg(t, a, b));
  const k = 1 - e;
  return {
    opacity: e,
    transform: still ? undefined : `translate(${dx * k}px, ${dy * k}px) scale(${scale + (1 - scale) * e})`,
  };
}

// Fades an element out (and nudges it left) as k goes 0 → 1, on top of its
// entrance stage style.
function withExit(base: CSSProperties, k: number, still: boolean): CSSProperties {
  if (k <= 0) return base;
  return {
    ...base,
    opacity: Number(base.opacity ?? 1) * (1 - k),
    transform: still ? base.transform : `${base.transform ?? ''} translateX(${-40 * k}px)`,
    pointerEvents: k > 0.5 ? 'none' : undefined,
  };
}

// Gold sparks thrown out from behind the victory panel, past its edges;
// angles and distances are fixed per spark so every victory looks the same.
const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 ? 0.2 : -0.1);
  const dist = 260 + ((i * 53) % 120);
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.7, spin: (i % 2 ? 1 : -1) * (180 + i * 20), delay: (i % 4) * 30 };
});

function VictoryPanel({ project, still }: { project: Project; still: boolean }) {
  return (
    // The flash belongs to the final blow; everything else waits --vd so the
    // hit reads first and the panel lands just after it.
    <div className="mz-victory-wrap" role="status">
      {!still && <div className="mz-flash" aria-hidden />}
      {!still && <div className="mz-burst" aria-hidden />}
      <div className="mz-box mz-victory">
        <div className="mz-victory-title" aria-label="Victory">
          {'Victory'.split('').map((ch, i) => (
            <span key={i} className="mz-victory-letter" style={{ animationDelay: `calc(var(--vd) + ${120 + i * 45}ms), calc(var(--vd) + 600ms)` }} aria-hidden>{ch}</span>
          ))}
        </div>
        <p className="mz-victory-line">{project.title} perishes.</p>
        {project.highlights && project.highlights.length > 0 && (
          <>
            <div className="mz-speaker mz-victory-tag">Obtained</div>
            <ul className="mz-loot">
              {project.highlights.map((h, i) => (
                <li key={h} style={{ animationDelay: `calc(var(--vd) + ${520 + i * 140}ms)` }}>{h}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      {!still && (
        <div className="mz-sparks" aria-hidden>
          {SPARKS.map((p, i) => (
            <span
              key={i}
              className="mz-spark"
              style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--spin': `${p.spin}deg`, animationDelay: `calc(var(--vd) + ${p.delay}ms)` } as CSSProperties}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Each project gets its own max HP so the numbers don't all read the same.
function maxHpOf(project: Project) {
  let h = 0;
  for (const ch of project.slug) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 120 + (h % 9) * 10;
}

interface Popup {
  id: number;
  amount: number;
  x: number;
  y: number;
  final: boolean; // the blow that brings HP to zero
}

// Floating damage numbers: each time enough HP has drained since the last
// one, a number pops up over the game and the frame shakes briefly. The
// final blow gets a bigger number and a heavier shake.
function useDamagePopups(hp: number, max: number, still: boolean, frame: RefObject<HTMLDivElement>) {
  const [popups, setPopups] = useState<Popup[]>([]);
  const lastHp = useRef(hp);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const dealt = lastHp.current - hp;
    if (dealt < 0) { lastHp.current = hp; return; } // scrolled back: heal silently
    if (dealt < 1 || (dealt < max * 0.07 && hp > 0)) return;
    lastHp.current = hp;
    const id = nextId.current++;
    const final = hp === 0;
    setPopups(list => [...list.slice(-3), {
      id,
      amount: dealt,
      x: final ? 50 : 20 + Math.random() * 60,
      y: final ? 40 : 15 + Math.random() * 45,
      final,
    }]);
    timers.current.push(window.setTimeout(() => setPopups(list => list.filter(p => p.id !== id)), final ? 700 : 900));
    if (!still) {
      const k = final ? 2.2 : 1;
      frame.current?.animate(
        [
          { translate: '0 0' },
          { translate: `${-6 * k}px ${2 * k}px` },
          { translate: `${5 * k}px ${-2 * k}px` },
          { translate: `${-3 * k}px ${1 * k}px` },
          { translate: '0 0' },
        ],
        { duration: final ? 420 : 220, easing: 'ease-out' },
      );
    }
  }, [hp, max, still, frame]);

  return popups;
}

interface EncounterProps {
  t: number;      // open/close transition, 0..1
  u: number;      // scroll units since the encounter started
  still: boolean;
  project: Project;
}

export default function Encounter({ t, u, still, project }: EncounterProps) {
  const max = maxHpOf(project);
  const fight = seg(u, FIGHT_START, FIGHT_END);
  const hp = Math.round(max * (1 - fight));
  const won = seg(u, FIGHT_END, FIGHT_END + 0.3);
  const frame = useRef<HTMLDivElement>(null);
  const popups = useDamagePopups(hp, max, still, frame);
  const [selected, setSelected] = useState(0);

  // Victory is an event, not a scrub: once the visitor scrolls past the
  // fight it plays its timed effects; scrolling back into the fight resets it
  // so it can play again.
  const [victory, setVictory] = useState(0); // 0 = not yet, n = nth time won
  useEffect(() => {
    if (won >= 0.5 && victory <= 0) setVictory(v => -v + 1);
    else if (won < 0.15 && victory > 0) setVictory(v => -v);
  }, [won, victory]);
  const victorious = victory > 0;

  const party = [
    { label: 'ROLE', value: project.role.join(' · ') },
    { label: 'ENGINE', value: project.technologies[0] },
    { label: 'YEAR', value: project.duration ?? '' },
  ];
  const commands = [
    project.liveUrl && { label: 'PLAY', href: project.liveUrl, external: true },
    project.videoUrl && { label: 'WATCH', href: project.videoUrl, external: true },
    { label: 'SYSTEMS', href: `#/game/${project.slug}`, external: false },
    project.githubUrl && { label: 'CODE', href: project.githubUrl, external: true },
  ].filter(Boolean) as { label: string; href: string; external: boolean }[];

  // The perish effect: the game drains of colour, sinks and fades out.
  const perish: CSSProperties = still
    ? { opacity: 1 - won * 0.85 }
    : {
        opacity: 1 - won * 0.85,
        filter: `grayscale(${won}) brightness(${1 - won * 0.4})`,
        transform: `translateY(${won * 14}px) scale(${1 - won * 0.06})`,
      };

  const visible = t > 0.3;
  return (
    <section
      className="mz-layer mz-battle"
      aria-label={project.title}
      style={{ visibility: visible ? 'visible' : 'hidden', pointerEvents: t > 0.9 ? 'auto' : 'none' }}
    >
      <div className="mz-battle-head" style={stage(t, 0.3, 0.55, still, 0, -40)}>
        <h2 className="mz-banner">{victorious ? `${project.title} perishes` : project.title}</h2>
        <div className="mz-plate mz-battle-sub">{project.subtitle}</div>
      </div>

      <div className="mz-enemy" style={stage(t, 0.4, 0.72, still, 0, 0, 0.55)}>
        <div
          className="mz-hp"
          role="progressbar"
          aria-label={`${project.title} HP`}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={hp}
          aria-valuetext={`${hp} of ${max} HP. Scroll down to reduce it.`}
          style={{ opacity: 1 - won }}
        >
          <span className="mz-hp-label">HP</span>
          <span className="mz-hp-track">
            <span className="mz-hp-fill" style={{ transform: `scaleX(${1 - fight})` }} />
          </span>
          <span className="mz-hp-num">{hp} / {max}</span>
        </div>

        <div className="mz-enemy-stage">
          <div ref={frame} className="mz-enemy-frame" style={perish}>
            {project.videoUrl
              ? <video src={project.videoUrl} autoPlay={!still} muted loop playsInline controls={still} />
              : <img src={project.images[0]} alt={`${project.title} screenshot`} />}
          </div>

          <div className="mz-damage-layer" aria-hidden>
            {popups.map(p => (
              <span key={p.id} className={`mz-damage${p.final ? ' mz-damage-final' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                {p.final && <span className="mz-final-label">Final blow</span>}
                {p.amount}
              </span>
            ))}
          </div>

          {victorious && <VictoryPanel key={victory} project={project} still={still} />}
        </div>
      </div>

      {/* The description steps aside when the victory panel takes over. */}
      <div className="mz-box mz-info" style={withExit(stage(t, 0.55, 0.85, still, -48, 0), won, still)}>
        <p>{project.description}</p>
      </div>

      <div className="mz-party" style={stage(t, 0.6, 0.9, still, 0, 40)}>
        {party.map(p => (
          <div key={p.label} className="mz-stat">
            <span className="mz-stat-label">{p.label}</span>
            <span className="mz-stat-value">{p.value}</span>
          </div>
        ))}
      </div>

      {/* The glove always points at one command, like the battle menu it's
          modelled on, so it's obvious these are clickable. */}
      <nav className="mz-box mz-commands" aria-label={`${project.title} links`} style={stage(t, 0.65, 0.95, still, 48, 0)}>
        {commands.map((c, i) => (
          <a
            key={c.label}
            href={c.href}
            className={i === selected ? 'selected' : ''}
            onMouseEnter={() => setSelected(i)}
            onFocus={() => setSelected(i)}
            {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {i === selected && <span className="mz-glove" aria-hidden />}
            {c.label}
          </a>
        ))}
      </nav>

      <div className="mz-plate mz-hint mz-battle-hint" style={stage(t, 0.9, 1, still)}>
        {victorious ? 'Scroll ↓ to continue · ↑ to go back' : 'Scroll ↓ to attack · ↑ to retreat'}
      </div>
    </section>
  );
}
