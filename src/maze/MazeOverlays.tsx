import type { CSSProperties } from 'react';
import { stopWeight, type Maze, type Stop } from './route';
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

function Entrance({ w }: { w: number }) {
  return (
    <div className="mz-layer mz-center" style={fadeStyle(w)}>
      <div className="mz-title-card">
        <div className="mz-kicker">a dungeon of shipped and unshipped games</div>
        <h1 className="mz-title">{personalInfo.name}</h1>
        <div className="mz-subtitle">{personalInfo.titles.join(' · ')}</div>
      </div>
      <div className="mz-scroll-hint">scroll to step forward ↓</div>
    </div>
  );
}

function About({ w }: { w: number }) {
  return (
    <div className="mz-layer mz-bottom" style={fadeStyle(w)}>
      <div className="mz-box mz-dialog">
        <div className="mz-speaker">{personalInfo.name}</div>
        <p>{professionalSummary}</p>
        <ul className="mz-strengths">
          {coreStrengths.map(s => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Encounter({ w, project }: { w: number; project: Project }) {
  const engine = project.technologies[0];
  const party = [
    { label: 'ROLE', value: project.role[0] },
    { label: 'ENGINE', value: engine },
    { label: 'YEAR', value: project.duration ?? '' },
    { label: 'STACK', value: project.technologies.slice(1, 3).join(' / ') },
  ];
  const commands = [
    project.liveUrl && { label: 'PLAY', href: project.liveUrl, external: true },
    project.videoUrl && { label: 'WATCH', href: project.videoUrl, external: true },
    { label: 'SYSTEMS', href: `#/game/${project.slug}`, external: false },
    project.githubUrl && { label: 'CODE', href: project.githubUrl, external: true },
  ].filter(Boolean) as { label: string; href: string; external: boolean }[];

  return (
    <div className="mz-layer mz-battle" style={fadeStyle(w)}>
      <div className="mz-banner">{project.title}</div>

      <div className="mz-enemy">
        <div className="mz-enemy-frame">
          {project.videoUrl
            ? <video src={project.videoUrl} autoPlay muted loop playsInline />
            : <img src={project.images[0]} alt={`${project.title} screenshot`} />}
        </div>
        <div className="mz-enemy-sub">{project.subtitle}</div>
      </div>

      <div className="mz-box mz-info">
        <p>{project.description}</p>
        {project.highlights && (
          <ul>{project.highlights.map(h => <li key={h}>{h}</li>)}</ul>
        )}
      </div>

      <div className="mz-party">
        {party.map(p => (
          <div key={p.label} className="mz-stat">
            <span className="mz-stat-label">{p.label}</span>
            <span className="mz-stat-value">{p.value}</span>
          </div>
        ))}
      </div>

      <nav className="mz-box mz-commands" aria-label={`${project.title} actions`}>
        {commands.map(c => (
          <a key={c.label} href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {c.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function Exit({ w }: { w: number }) {
  return (
    <div className="mz-layer mz-center" style={fadeStyle(w)}>
      <div className="mz-title-card">
        <div className="mz-kicker">you reached the exit</div>
        <h2 className="mz-title">Send a message</h2>
        <div className="mz-subtitle">Open to gameplay programming and game systems roles.</div>
        <nav className="mz-box mz-commands mz-commands-row" aria-label="Contact">
          <a href={`mailto:${personalInfo.email}`}>EMAIL</a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LINKEDIN</a>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GITHUB</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer">CV</a>
        </nav>
      </div>
    </div>
  );
}

function renderStop(stop: Stop, w: number) {
  switch (stop.kind) {
    case 'entrance': return <Entrance key={stop.id} w={w} />;
    case 'about': return <About key={stop.id} w={w} />;
    case 'exit': return <Exit key={stop.id} w={w} />;
    case 'encounter': {
      const project = projects.find(p => p.slug === stop.slug);
      return project ? <Encounter key={stop.id} w={w} project={project} /> : null;
    }
  }
}

export default function MazeOverlays({ maze, s, onJump }: { maze: Maze; s: number; onJump: (stop: Stop) => void }) {
  const current = [...maze.stops].reverse().find(st => s >= st.start - 0.05) ?? maze.stops[0];
  return (
    <>
      {maze.stops.map(stop => renderStop(stop, stopWeight(stop, s)))}

      <div className="mz-hud">
        <div className="mz-box mz-location">
          <span className="mz-location-name">AQL</span>
          <span>{STOP_LABELS[current.id] ?? ''}</span>
        </div>
      </div>

      <nav className="mz-route" aria-label="Rooms">
        {maze.stops.map(stop => (
          <button
            key={stop.id}
            className={stop.id === current.id ? 'active' : ''}
            onClick={() => onJump(stop)}
            title={STOP_LABELS[stop.id]}
          >
            <span className="mz-route-dot" />
            <span className="mz-route-label">{STOP_LABELS[stop.id]}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
