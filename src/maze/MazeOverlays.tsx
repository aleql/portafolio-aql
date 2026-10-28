import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import GameplayPreview from '../components/GameplayPreview';
import { approachT, encounterT, stopWeight, type Maze, type Stop } from './route';
import Encounter from './Encounter';
import { personalInfo, portfolioHeadline, professionalSummary, coreStrengths, projects } from '../data/portfolio';

const CV_URL = `${import.meta.env.BASE_URL}cv.pdf`;

export const STOP_LABELS: Record<string, string> = {
  entrance: 'Entrance',
  about: 'The Operator',
  'enc-claws': 'Claws & Cue Balls',
  'enc-goblin': 'Goblin TD',
  'enc-bit': 'Bit Heroes Quest',
  'enc-eye': 'Eye-Search',
  'enc-kana': 'Kanamura',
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

function Entrance({ w, onExplore, still }: { w: number; onExplore: () => void; still: boolean }) {
  return (
    <section className="mz-layer mz-center" style={fadeStyle(w)} aria-label="Entrance">
      <div className="mz-title-card">
        <div className="mz-plate mz-kicker">Gameplay Programmer · Unity / C# · Unreal / C++</div>
        <h1 className="mz-title">{personalInfo.name}</h1>
        <p className="mz-plate mz-subtitle mz-intro">{portfolioHeadline}</p>
        <div className="mz-entrance-actions">
          <Link className="portfolio-action portfolio-action-gold" to="/cv?section=games">View projects →</Link>
          <button className="portfolio-action" type="button" onClick={onExplore}>Explore the maze ↓</button>
        </div>
        {w > 0.01 && <GameplayPreview compact motionOff={still} />}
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
  // No "scroll to walk" past the exit: the route is over (and something is watching).
  const walkHint = s > maze.total - 0.5 ? 0 : Math.max(0, 1 - busy * 3 - (warning?.w ?? 0) * 3);

  return (
    <>
      {maze.stops.map(stop => {
        switch (stop.kind) {
          case 'entrance': return <Entrance key={stop.id} w={stopWeight(stop, s)} still={still} onExplore={() => { const first = maze.stops.find(st => st.kind === 'encounter'); if (first) onJump(first); }} />;
          case 'about': return <About key={stop.id} w={stopWeight(stop, s)} />;
          case 'exit': return <Exit key={stop.id} w={stopWeight(stop, s)} />;
          case 'encounter': {
            const project = projects.find(p => p.slug === stop.slug);
            return project ? <Encounter key={stop.id} t={encounterT(stop, s)} u={s - stop.start} still={still} project={project} /> : null;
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

      <nav className="mz-quick-links mz-plate" aria-label="Portfolio">
        <Link to="/cv?section=games">Projects</Link>
        <Link to="/cv">CV</Link>
        <a href={`mailto:${personalInfo.email}`}>Contact</a>
      </nav>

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
