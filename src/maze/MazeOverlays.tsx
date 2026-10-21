import type { CSSProperties } from 'react';
import { approachT, easeOut, encounterT, seg, stopWeight, type Maze, type Stop } from './route';
import { personalInfo, professionalSummary, coreStrengths, projects, type Project } from '../data/portfolio';

const CV_URL = 'https://raw.githubusercontent.com/aleql/portafolio-aql/main/public/cv.pdf';

export const STOP_LABELS: Record<string, string> = {
  entrance: 'Entrance',
  about: 'The Operator',
  'enc-claws': 'Claws & Cue Balls',
  'enc-goblin': 'Goblin TD',
  'enc-bit': 'Bit Heroes Quest',
  'enc-eye': 'Eye-Search',
  exit: 'Exit · Contact',
};

function fadeStyle(w: number): CSSProperties {
  return {
    opacity: w,
    visibility: w > 0.01 ? 'visible' : 'hidden',
    pointerEvents: w > 0.6 ? 'auto' : 'none',
    transform: `translateY(${(1 - w) * 14}px)`,
  };
}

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

function Entrance({ w }: { w: number }) {
  return (
    <section className="mz-layer mz-center" style={fadeStyle(w)} aria-label="Entrance">
      <div className="mz-title-card">
        <div className="mz-plate mz-kicker">A dungeon of shipped and in-development games</div>
        <h1 className="mz-title">{personalInfo.name}</h1>
        <div className="mz-plate mz-subtitle">{personalInfo.titles.join(' · ')}</div>
      </div>
    </section>
  );
}

function About({ w }: { w: number }) {
  return (
    <section className="mz-layer mz-bottom" style={fadeStyle(w)} aria-label="About">
      <div className="mz-box mz-dialog">
        <div className="mz-speaker">{personalInfo.name}</div>
        <p>{professionalSummary}</p>
        <ul className="mz-strengths">
          {coreStrengths.map(s => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Encounter({ t, still, project }: { t: number; still: boolean; project: Project }) {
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

  // The swirl opens over 0–0.4 of t; then banner, game, and panels arrive in turn.
  const visible = t > 0.3;
  return (
    <section
      className="mz-layer mz-battle"
      aria-label={project.title}
      style={{ visibility: visible ? 'visible' : 'hidden', pointerEvents: t > 0.9 ? 'auto' : 'none' }}
    >
      <div className="mz-battle-head" style={stage(t, 0.3, 0.55, still, 0, -40)}>
        <h2 className="mz-banner">{project.title}</h2>
        <div className="mz-plate mz-battle-sub">{project.subtitle}</div>
      </div>

      <div className="mz-enemy" style={stage(t, 0.4, 0.72, still, 0, 0, 0.55)}>
        <div className="mz-enemy-frame">
          {project.videoUrl
            ? <video src={project.videoUrl} autoPlay={!still} muted loop playsInline controls={still} />
            : <img src={project.images[0]} alt={`${project.title} screenshot`} />}
        </div>
      </div>

      <div className="mz-box mz-info" style={stage(t, 0.55, 0.85, still, -48, 0)}>
        <p>{project.description}</p>
        {project.highlights && (
          <ul>{project.highlights.map(h => <li key={h}>{h}</li>)}</ul>
        )}
      </div>

      <div className="mz-party" style={stage(t, 0.6, 0.9, still, 0, 40)}>
        {party.map(p => (
          <div key={p.label} className="mz-stat">
            <span className="mz-stat-label">{p.label}</span>
            <span className="mz-stat-value">{p.value}</span>
          </div>
        ))}
      </div>

      <nav className="mz-box mz-commands" aria-label={`${project.title} links`} style={stage(t, 0.65, 0.95, still, 48, 0)}>
        {commands.map(c => (
          <a key={c.label} href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {c.label}
          </a>
        ))}
      </nav>

      <div className="mz-plate mz-hint mz-battle-hint" style={stage(t, 0.9, 1, still)}>
        Scroll ↓ to move on · ↑ to go back
      </div>
    </section>
  );
}

function Exit({ w }: { w: number }) {
  return (
    <section className="mz-layer mz-center" style={fadeStyle(w)} aria-label="Contact">
      <div className="mz-title-card">
        <div className="mz-plate mz-kicker">You reached the exit</div>
        <h2 className="mz-title">Send a message</h2>
        <div className="mz-plate mz-subtitle">Open to gameplay programming, game design and level design roles.</div>
        <nav className="mz-box mz-commands mz-commands-row" aria-label="Contact links">
          <a href={`mailto:${personalInfo.email}`}>EMAIL</a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LINKEDIN</a>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GITHUB</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer">CV</a>
        </nav>
      </div>
    </section>
  );
}

interface Props {
  maze: Maze;
  s: number;
  still: boolean;
  onJump: (stop: Stop) => void;
  onToggleMotion: () => void;
}

export default function MazeOverlays({ maze, s, still, onJump, onToggleMotion }: Props) {
  const current = [...maze.stops].reverse().find(st => s >= st.start - 0.05) ?? maze.stops[0];

  // How much of the screen is already taken by a room, an encounter, or the
  // warning before one. The generic "scroll to walk" hint only shows in the gaps.
  let busy = 0;
  let warning: { w: number; title: string } | null = null;
  for (const stop of maze.stops) {
    if (stop.kind === 'encounter') {
      busy = Math.max(busy, encounterT(stop, s));
      const a = approachT(stop, s);
      if (a > (warning?.w ?? 0)) warning = { w: a, title: projects.find(p => p.slug === stop.slug)?.title ?? '' };
    } else if (stop.kind !== 'entrance') {
      busy = Math.max(busy, stopWeight(stop, s));
    }
  }
  const walkHint = Math.max(0, 1 - busy * 3 - (warning?.w ?? 0) * 3);

  return (
    <>
      {maze.stops.map(stop => {
        switch (stop.kind) {
          case 'entrance': return <Entrance key={stop.id} w={stopWeight(stop, s)} />;
          case 'about': return <About key={stop.id} w={stopWeight(stop, s)} />;
          case 'exit': return <Exit key={stop.id} w={stopWeight(stop, s)} />;
          case 'encounter': {
            const project = projects.find(p => p.slug === stop.slug);
            return project ? <Encounter key={stop.id} t={encounterT(stop, s)} still={still} project={project} /> : null;
          }
        }
      })}

      {warning && (
        <div className="mz-warning" style={fadeStyle(warning.w)} role="status">
          <div className="mz-box mz-warning-box">
            <span className="mz-warning-tag">ENCOUNTER</span>
            <span>{warning.title} blocks the path</span>
          </div>
          <div className="mz-plate mz-hint">Keep scrolling to open it</div>
        </div>
      )}

      <div className="mz-plate mz-hint mz-walk-hint" style={{ opacity: walkHint, visibility: walkHint > 0.01 ? 'visible' : 'hidden' }}>
        Scroll ↓ to walk · ↑ to go back
      </div>

      <div className="mz-hud">
        <div className="mz-box mz-location">
          <span className="mz-location-name">AQL</span>
          <span>{STOP_LABELS[current.id] ?? ''}</span>
        </div>
        <button className="mz-box mz-motion" onClick={onToggleMotion} aria-pressed={!still}>
          Motion: {still ? 'off' : 'on'}
        </button>
      </div>

      <nav className="mz-box mz-route" aria-label="Rooms">
        {maze.stops.map(stop => (
          <button
            key={stop.id}
            className={stop.id === current.id ? 'active' : ''}
            onClick={() => onJump(stop)}
            aria-label={`Go to ${STOP_LABELS[stop.id]}`}
            aria-current={stop.id === current.id ? 'location' : undefined}
          >
            <span className="mz-route-label">{STOP_LABELS[stop.id]}</span>
            <span className="mz-route-dot" />
          </button>
        ))}
      </nav>
    </>
  );
}
