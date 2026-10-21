import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../data/portfolio';
import { GAME_SLUGS, getGamePage } from '../data/games';
import { useClayBody } from '../components/clay/useClayBody';
import ClayTopbar from '../components/clay/ClayTopbar';
import '../styles/maze.css';
import '../styles/clay-pages.css';

export default function GamePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const project = projects.find(p => p.slug === slug);
  const [shown, setShown] = useState(0);
  useClayBody();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setShown(0);
  }, [slug]);

  if (!project) {
    return (
      <div className="cp-root">
        <ClayTopbar />
        <section className="cp-hero">
          <h1 className="cp-title">Nothing down this corridor</h1>
          <p className="cp-pitch">No project matches "{slug}".</p>
        </section>
      </div>
    );
  }

  const g = getGamePage(project);
  const order = GAME_SLUGS.includes(slug) ? GAME_SLUGS : projects.filter(p => !p.hidden).map(p => p.slug);
  const idx = order.indexOf(slug);
  const prev = projects.find(p => p.slug === order[(idx - 1 + order.length) % order.length]);
  const next = projects.find(p => p.slug === order[(idx + 1) % order.length]);

  return (
    <div className="cp-root">
      <ClayTopbar />

      <header className="cp-hero">
        <div className="cp-status">{g.status}</div>
        <h1 className="cp-title">{g.title}</h1>
        <p className="cp-pitch">{g.pitch}</p>
        <div className="cp-facts">
          {g.facts.map(f => (
            <div key={f.label} className="mz-stat">
              <span className="mz-stat-label">{f.label}</span>
              <span className="mz-stat-value">{f.value}</span>
            </div>
          ))}
        </div>
        {g.links.length > 0 && (
          <nav className="mz-box mz-commands mz-commands-row cp-links" aria-label="Links">
            {g.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </nav>
        )}
      </header>

      {(g.video || g.images.length > 0) && (
        <section className="cp-media">
          <div className="cp-frame">
            {g.video
              ? <video src={g.video} autoPlay muted loop playsInline />
              : <img src={g.images[shown]} alt={`${g.title} screenshot ${shown + 1}`} />}
          </div>
          {!g.video && g.images.length > 1 && (
            <div className="cp-thumbs">
              {g.images.map((src, i) => (
                <button key={src} className={i === shown ? 'active' : ''} onClick={() => setShown(i)} aria-label={`Show screenshot ${i + 1}`}>
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="cp-section">
        <h2 className="cp-banner">The game</h2>
        <div className="mz-box cp-text">
          {g.brief.map(p => <p key={p}>{p}</p>)}
          {g.output && <p className="cp-output"><span className="mz-speaker">Output</span> {g.output}</p>}
        </div>
      </section>

      {g.myWork.length > 0 && (
        <section className="cp-section">
          <h2 className="cp-banner">My work</h2>
          <ul className="mz-box cp-text cp-list">
            {g.myWork.map(w => <li key={w}>{w}</li>)}
          </ul>
        </section>
      )}

      {g.coreLoop && (
        <section className="cp-section">
          <h2 className="cp-banner">Core loop</h2>
          <ol className="cp-loop">
            {g.coreLoop.map((s, i) => (
              <li key={s.title} className="mz-box">
                <span className="cp-step-num">{i + 1}</span>
                <span className="cp-step-title">{s.title}</span>
                <span className="cp-step-detail">{s.detail}</span>
                {i < g.coreLoop!.length - 1 && <span className="cp-loop-arrow" aria-hidden>→</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {g.levels && (
        <section className="cp-section">
          <h2 className="cp-banner">Level design</h2>
          <p className="cp-intro">{g.levels.intro}</p>
          <div className="cp-cards">
            {g.levels.items.map(l => (
              <div key={l.name} className="mz-box cp-card">
                <h3>{l.name}</h3>
                <p>{l.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {g.systems && (
        <section className="cp-section">
          <h2 className="cp-banner">Systems</h2>
          <div className="cp-cards">
            {g.systems.map((s, i) => (
              <article key={s.title} className="mz-box cp-card">
                <h3><span className="cp-sys-num">{String(i + 1).padStart(2, '0')}</span> {s.title}</h3>
                {s.image && <img className="cp-sys-img" src={s.image} alt={s.caption ?? s.title} loading="lazy" />}
                <p>{s.body}</p>
                {s.focus && <p className="cp-focus"><span>Implementation focus</span> {s.focus}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {g.credits && <p className="cp-credits">{g.credits}</p>}

      <nav className="cp-pager" aria-label="Other projects">
        {prev && <Link to={`/game/${prev.slug}`} className="mz-box">← {prev.title}</Link>}
        {next && <Link to={`/game/${next.slug}`} className="mz-box">{next.title} →</Link>}
      </nav>
    </div>
  );
}
