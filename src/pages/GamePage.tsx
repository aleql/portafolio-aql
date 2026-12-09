import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { personalInfo, projects } from '../data/portfolio';
import { GAME_SLUGS, getGamePage, type ChartId, type Diagram, type GameStep, type Media } from '../data/games';
import { IntensityChart, SlotsDiagram, WinRateChart } from '../components/game/BalanceCharts';
import { BiwaRamp, VocabChart } from '../components/game/KanamuraCharts';
import { ActiveDaysChart, ReactionChart } from '../components/game/EyeSearchCharts';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';
import '../styles/cv.css';
import '../styles/game-page.css';
import '../styles/game-case.css';
import '../styles/game-modern.css';

// Same motion preference as the maze: explicit choice first, then the OS.
function prefersStill() {
  const saved = localStorage.getItem('mz-motion');
  if (saved) return saved === 'off';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Fade sections in as they scroll into view.
function useReveal(key: string, still: boolean) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.rv')];
    if (still) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [key, still]);
}

// Highlights the chapter currently on screen.
function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getClientRects().length > 0 && el.getBoundingClientRect().top <= line) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids]);
  return active;
}

// Counts a stat up from zero the first time it is seen.
function CountUp({ value, still }: { value: string; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^([^\d]*)([\d,.]+)(.*)$/);
  const [shown, setShown] = useState(still || !match ? value : value.replace(/[\d,.]+/, '0'));
  useEffect(() => {
    if (still || !match) { setShown(value); return; }
    const target = Number(match[2].replace(/,/g, ''));
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1100);
        const v = Math.round(target * (1 - (1 - k) ** 3));
        setShown(`${match[1]}${v.toLocaleString('en-US')}${match[3]}`);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, still]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

function Head({ n, kicker, title, lead, id }: { n: string; kicker: string; title: string; lead?: ReactNode; id: string }) {
  return (
    <div className="g-head rv">
      <span className="g-kicker"><b>{n}</b> {kicker}</span>
      <h2 id={`${id}-title`}>{title}</h2>
      {lead && <div className="g-lead">{lead}</div>}
    </div>
  );
}

// Muted looping gameplay clip. Plays only while on screen; with motion off it
// shows the poster and native controls instead of autoplaying.
function Clip({ media, className = '' }: { media: Media; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still] = useState(prefersStill);
  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [still]);
  return (
    <video
      ref={ref}
      className={className}
      src={media.src}
      poster={media.poster}
      muted
      loop
      playsInline
      preload={still ? 'none' : 'metadata'}
      controls={still}
      aria-label={media.caption ?? 'Gameplay clip'}
    />
  );
}

// Browser build of a game in a full-screen overlay; the iframe only loads
// once the visitor asks for it.
function PlayOverlay({ embed, title, onClose }: { embed: { src: string; label: string; note?: string }; title: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="g-play" role="dialog" aria-modal="true" aria-label={`${title}: ${embed.label}`}>
      <div className="g-play-bar">
        <strong>{title}</strong>
        {embed.note && <span>{embed.note}</span>}
        <button ref={closeRef} type="button" className="g-btn g-btn-sm" onClick={onClose}>Close ✕</button>
      </div>
      <div className="g-play-frame">
        <iframe
          src={embed.src}
          title={`${title}, playable build`}
          allow="autoplay; fullscreen; gamepad"
          allowFullScreen
        />
      </div>
    </div>
  );
}

// Clickable image that opens in the lightbox.
function Shot({ media, alt, onOpen, className = '' }: { media: Media; alt: string; onOpen: (m: Media) => void; className?: string }) {
  if (media.video) {
    return (
      <figure className={`g-shot g-shot-clip ${className}`}>
        <Clip media={media} />
        {media.caption && <figcaption>{media.caption}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className={`g-shot ${className}`}>
      <button type="button" className="g-shot-btn" onClick={() => onOpen(media)} aria-label={`Enlarge: ${media.caption ?? alt}`}>
        <img src={media.src} alt={media.caption ?? alt} loading="lazy" />
        <span className="g-shot-zoom" aria-hidden>⤢</span>
      </button>
      {media.caption && <figcaption>{media.caption}</figcaption>}
    </figure>
  );
}

function Lightbox({ media, onClose }: { media: Media | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!media) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, [media, onClose]);
  if (!media) return null;
  return (
    <div className="g-lightbox" role="dialog" aria-modal="true" aria-label={media.caption ?? 'Image'} onClick={onClose}>
      <figure onClick={e => e.stopPropagation()}>
        <img src={media.src} alt={media.caption ?? ''} />
        {media.caption && <figcaption>{media.caption}</figcaption>}
      </figure>
      <button ref={closeRef} type="button" className="g-lightbox-close" onClick={onClose}>Close ✕</button>
    </div>
  );
}

// Loop diagram: steps placed around a ring with arrows between them.
// Falls back to a vertical list on narrow screens (CSS).
function LoopRing({ steps, label }: { steps: GameStep[]; label: string }) {
  const n = steps.length;
  const R = 41;
  const pos = (i: number, offset = 0) => {
    const a = ((i + offset) / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * R, y: 50 + Math.sin(a) * R, deg: (a * 180) / Math.PI };
  };
  return (
    <figure className="gp-ring" aria-label={label}>
      <svg className="gp-ring-svg" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r={R} />
        {steps.map((_, i) => {
          const p = pos(i, 0.5);
          return <path key={i} d="M-1.6 -1.6 L1.6 0 L-1.6 1.6 Z" transform={`translate(${p.x} ${p.y}) rotate(${p.deg + 90})`} />;
        })}
      </svg>
      <figcaption className="gp-ring-center">{label}</figcaption>
      <ol className="gp-ring-steps">
        {steps.map((s, i) => {
          const p = pos(i);
          return (
            <li key={s.title} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <span className="gp-ring-num">{i + 1}</span>
              <strong>{s.title}</strong>
              <span>{s.detail}</span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="gp-steps" aria-label="How it runs">
      {steps.map((s, i) => (
        <li key={s}>
          <span>{s}</span>
          {i < steps.length - 1 && <span className="gp-steps-arrow" aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}

function DiagramView({ d }: { d: Diagram }) {
  return (
    <figure className={`g-card g-panel gp-dg gp-dg-${d.kind} rv`}>
      <div className="g-panel-title">{d.title}</div>
      <div className="gp-dg-groups">
        {d.groups.map(g => (
          <section key={g.label} className="gp-dg-group">
            <header className="gp-dg-label">
              <strong>{g.label}</strong>
              {g.sub && <span>{g.sub}</span>}
            </header>
            <ol className={`gp-dg-items${g.flow ? ' is-flow' : ''}`}>
              {g.items.map(it => (
                <li key={it.title}>
                  <strong>{it.title}</strong>
                  <span>{it.detail}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {d.footer && (
        <div className="gp-flow-ending">
          <span className="gp-flow-ending-tag">{d.footer.title}</span>
          <span>{d.footer.detail}</span>
        </div>
      )}
      {d.caption && <figcaption className="gp-dg-caption">{d.caption}</figcaption>}
    </figure>
  );
}

function Chart({ id }: { id: ChartId }) {
  const title = { intensity: 'Campaign intensity', winrate: 'Simulated win rate by run', slots: 'Master table plan', vocab: 'Content audit', biwa: 'Default difficulty ramp', 'es-reaction': 'Crowded Desk reaction time', 'es-days': 'Patients active per therapy day' }[id];
  return (
    <div className="g-card g-panel rv">
      <div className="g-panel-title">{title}</div>
      {id === 'intensity' && <IntensityChart />}
      {id === 'winrate' && <WinRateChart />}
      {id === 'slots' && <SlotsDiagram />}
      {id === 'vocab' && <VocabChart />}
      {id === 'biwa' && <BiwaRamp />}
      {id === 'es-reaction' && <ReactionChart />}
      {id === 'es-days' && <ActiveDaysChart />}
    </div>
  );
}

function Numbers({ items, still, compact }: { items: { value: string; label: string }[]; still: boolean; compact?: boolean }) {
  return (
    <dl className={`g-numbers${compact ? ' g-numbers-compact' : ''} rv`}>
      {items.map(s => (
        <div key={s.label}>
          <dd><CountUp value={s.value} still={still} /></dd>
          <dt>{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

export default function GamePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const project = projects.find(p => p.slug === slug);
  const [still] = useState(prefersStill);
  const [lightbox, setLightbox] = useState<Media | null>(null);
  const [playing, setPlaying] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const closePlay = useCallback(() => setPlaying(false), []);
  const open = useCallback((m: Media) => setLightbox(m), []);
  const close = useCallback(() => setLightbox(null), []);
  useClayBody();

  useEffect(() => { window.scrollTo({ top: 0 }); setDetailsOpen(false); }, [slug]);

  const g = project ? getGamePage(project) : null;

  const chapters = useMemo(() => {
    if (!g) return [];
    return [
      { id: 'overview', label: 'Overview', on: true },
      { id: 'my-work', label: 'My work', on: g.myWork.length > 0 },
      { id: 'turn', label: g.beats?.nav ?? (g.beats?.title.startsWith('One wave') ? 'A wave' : 'A turn'), on: !!g.beats },
      { id: 'design', label: 'Game design', on: !!g.design },
      { id: 'cards', label: 'Cards', on: !!g.cards },
      { id: 'levels', label: 'Level design', on: !!g.levels },
      { id: 'balance', label: g.balance?.nav ?? 'Balance', on: !!g.balance },
      { id: 'systems', label: 'Systems', on: !!g.systems?.length },
      { id: 'development', label: 'Development', on: !!g.history },
      { id: 'public', label: 'In public', on: !!g.exhibited },
      ...(g.sections ?? []).map((s, i) => ({ id: `extra-${i}`, label: s.heading, on: true })),
      { id: 'gallery', label: 'Gallery', on: !!g.gallery?.length },
    ].filter(c => c.on);
  }, [g]);
  const ids = useMemo(() => chapters.map(c => c.id), [chapters]);
  const active = useScrollSpy(ids);
  useReveal(`${slug}-${detailsOpen}`, still);

  if (!project || !g) {
    return (
      <div className="g">
        <div className="g-wrap g-missing">
          <h1>Nothing down this corridor</h1>
          <p>No project matches "{slug}".</p>
          <Link to="/" className="cv-btn cv-btn-gold">Back to the maze</Link>
        </div>
      </div>
    );
  }

  const order = GAME_SLUGS.includes(slug) ? GAME_SLUGS : projects.filter(p => !p.hidden).map(p => p.slug);
  const idx = order.indexOf(slug);
  const next = projects.find(p => p.slug === order[(idx + 1) % order.length]);
  const nextPage = next ? getGamePage(next) : null;

  const num = (id: string) => String(ids.indexOf(id) + 1).padStart(2, '0');
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById(id);
    const disclosure = target?.closest('details');
    if (disclosure) { disclosure.open = true; setDetailsOpen(true); }
    requestAnimationFrame(() => target?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }));
  };
  const featured = g.systems?.filter(s => s.media) ?? [];
  const plain = g.systems?.filter(s => !s.media) ?? [];

  return (
    <div className={`g${still ? ' g-still' : ''}`}>
      {/* ===== Hero ===== */}
      <header className="g-hero">
        <div className="g-hero-bg" aria-hidden>
          {g.heroClip && !still
            ? <video src={g.heroClip} poster={g.backdrop} autoPlay muted loop playsInline />
            : g.backdrop
            ? <img src={g.backdrop} alt="" />
            : g.hero?.video
              ? <video src={g.hero.src} autoPlay={!still} muted loop playsInline />
              : g.hero && <img src={g.hero.src} alt="" />}
        </div>
        <div className="g-wrap g-hero-top">
          <Link to="/cv?section=games" className="g-ghost">← Projects</Link>
          <nav className="g-top-links" aria-label="Portfolio"><Link to="/" className="g-ghost">Maze</Link><Link to="/cv" className="g-ghost">CV</Link><a href={`mailto:${personalInfo.email}`} className="g-ghost">Contact</a></nav>
        </div>
        <div className="g-wrap g-hero-body">
          <div className="g-hero-copy">
            <span className="g-pill"><span className="g-dot" aria-hidden /> {g.status}</span>
            <h1 className="g-title">{g.title}</h1>
            <p className="g-pitch">{g.pitch}</p>
            <div className="g-actions">
              {g.links.map((l, i) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`g-btn${i === 0 ? ' g-btn-gold' : ''}`}>
                  {l.label} <span aria-hidden>↗</span>
                </a>
              ))}
              {g.embed && (
                <button type="button" className="g-btn" onClick={() => setPlaying(true)}>
                  <span aria-hidden>▶</span> {g.embed.label}
                </button>
              )}
              <a href="#overview" onClick={go('overview')} className="g-btn">Read the case study <span aria-hidden>↓</span></a>
            </div>
            {g.links[0]?.meta && <p className="g-link-meta">{g.links[0].meta}</p>}
          </div>
          <dl className="g-hero-facts">
            {g.facts.map(f => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* ===== Chapter bar ===== */}
      <nav className="g-chapters" aria-label="Chapters">
        <div className="g-wrap g-chapters-inner">
          <span className="g-chapters-title">{g.title}</span>
          <ol>
            {chapters.map(c => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={go(c.id)} className={active === c.id ? 'active' : ''} aria-current={active === c.id ? 'true' : undefined}>
                  {c.label}
                </a>
              </li>
            ))}
          </ol>
          {g.links[0] && (
            <a href={g.links[0].href} target="_blank" rel="noopener noreferrer" className="g-btn g-btn-gold g-btn-sm">{g.links[0].label} ↗</a>
          )}
        </div>
      </nav>

      <main>
        {/* ===== Overview ===== */}
        <section id="overview" className="g-section" aria-labelledby="overview-title">
          <div className="g-wrap">
            <Head id="overview" n={num('overview')} kicker="Overview" title={g.summary ? 'The work at a glance' : 'The game'} />
            {g.summary ? (
              <>
                <div className="g-summary-grid">
                  {([
                    ['The problem', g.summary.problem], ['My responsibility', g.summary.contribution],
                    ['Key decision', g.summary.decision], ['The result', g.summary.result],
                  ] as const).map(([label, body]) => <article key={label} className="g-summary-item"><h3>{label}</h3><p>{body}</p></article>)}
                </div>
                {g.summary.scope && <p className="g-summary-scope">{g.summary.scope}</p>}
                {g.summary.media && <Shot media={g.summary.media} alt={`${g.title}: my work`} onOpen={open} className="g-summary-media" />}
              </>
            ) : <>
            {g.numbers && <Numbers items={g.numbers} still={still} />}
            <div className="g-bento">
              <article className="g-card g-bento-concept rv">
                <h3>Concept</h3>
                <p>{g.about.concept}</p>
                {g.tags.length > 0 && <ul className="g-tags">{g.tags.map(t => <li key={t}>{t}</li>)}</ul>}
              </article>
              {g.glance?.map(c => (
                <article key={c.title} className="g-card g-bento-small rv">
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </article>
              ))}
              {g.about.context && (
                <article className="g-card g-bento-small rv">
                  <h3>Context</h3>
                  <p>{g.about.context}</p>
                </article>
              )}
            </div>
            </>}

            {g.demo && (
              <div className="g-card g-demo rv">
                <div>
                  <h3>{g.demo.title}</h3>
                  <ul>{g.demo.items.map(it => <li key={it}>{it}</li>)}</ul>
                </div>
                <div className="g-demo-cta">
                  {g.links[0] && (
                    <a href={g.links[0].href} target="_blank" rel="noopener noreferrer" className="g-btn g-btn-gold">{g.links[0].label} <span aria-hidden>↗</span></a>
                  )}
                  {g.links[0]?.meta && <span>{g.links[0].meta}</span>}
                </div>
              </div>
            )}

            {g.pillars && (
              <div className="g-pillars rv" aria-label="Design pillars">
                <h3 className="g-subhead">Design pillars</h3>
                <ol>
                  {g.pillars.map((p, i) => (
                    <li key={p}>
                      <span className="g-pillar-num" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                      <strong>{p}</strong>
                      {g.pillarNotes?.[i] && <span>{g.pillarNotes[i]}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* ===== My work ===== */}
        {g.myWork.length > 0 && (
          <section id="my-work" className="g-section g-section-alt" aria-labelledby="my-work-title">
            <div className="g-wrap g-split">
              <div className="g-split-side">
                <Head id="my-work" n={num('my-work')} kicker="My work" title="What I built" lead={g.myWorkIntro && <p>{g.myWorkIntro}</p>} />
                {g.output && (
                  <div className="g-output rv">
                    <span>Outcome</span>
                    <p>{g.output}</p>
                  </div>
                )}
              </div>
              <ol className="g-worklist">
                {g.myWork.map((w, i) => (
                  <li key={w} className="rv" style={{ '--d': `${i * 50}ms` } as CSSProperties}>
                    <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                    <p>{w}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <details className="g-deep-dive" open={detailsOpen} onToggle={e => setDetailsOpen(e.currentTarget.open)}>
          <summary className="g-wrap"><span>Explore the full case study</span><small>Design decisions, systems, development, and supporting evidence</small></summary>
        {g.quote && (
          <section className="g-quote rv" aria-label="Key design insight">
            <div className="g-wrap">
              <blockquote>
                <p>“{g.quote.text}”</p>
                {g.quote.note && <footer>{g.quote.note}</footer>}
              </blockquote>
            </div>
          </section>
        )}

        {/* ===== One turn, three beats ===== */}
        {g.beats && (
          <section id="turn" className="g-section" aria-labelledby="turn-title">
            <div className="g-wrap">
              <Head id="turn" n={num('turn')} kicker="In play" title={g.beats.title} lead={g.beats.intro && <p>{g.beats.intro}</p>} />
              <ol className="g-beats">
                {g.beats.items.map((b, i) => (
                  <li key={b.title} className="rv" style={{ '--d': `${i * 90}ms` } as CSSProperties}>
                    <Shot media={b.media} alt={b.title} onOpen={open} className="g-beat-media" />
                    <div className="g-beat-body">
                      <span className="g-beat-num">{String(i + 1).padStart(2, '0')}</span>
                      <h3>{b.title}</h3>
                      <p>{b.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ===== Game design ===== */}
        {g.design && (
          <section id="design" className="g-section" aria-labelledby="design-title">
            <div className="g-wrap">
              <Head id="design" n={num('design')} kicker={g.design.kicker ?? 'Game design'} title={g.design.title ?? 'Loops and structure'} lead={g.design.intro.map(p => <p key={p}>{p}</p>)} />
              {(g.design.coreLoop || g.design.metaLoop) && (
                <div className={`g-loops${g.design.coreLoop && g.design.metaLoop ? ' g-loops-two' : ''}`}>
                  {g.design.coreLoop && (
                    <div className="g-card g-panel rv">
                      <div className="g-panel-title">Core loop</div>
                      <LoopRing steps={g.design.coreLoop} label="Core loop" />
                    </div>
                  )}
                  {g.design.metaLoop && (
                    <div className="g-card g-panel rv">
                      <div className="g-panel-title">Meta progression</div>
                      <LoopRing steps={g.design.metaLoop} label="Meta loop" />
                    </div>
                  )}
                </div>
              )}
              {g.design.flow && (
                <div className="g-card g-panel rv">
                  <div className="g-panel-title">Flow of a run</div>
                  <ol className="gp-flow">
                    {g.design.flow.steps.map((s, i) => (
                      <li key={s.title}>
                        <span className="gp-flow-num">{i + 1}</span>
                        <strong>{s.title}</strong>
                        <span>{s.detail}</span>
                      </li>
                    ))}
                  </ol>
                  {g.design.flow.ending && (
                    <div className="gp-flow-ending">
                      <span className="gp-flow-ending-tag">Finally</span>
                      <strong>{g.design.flow.ending.title}</strong>
                      <span>{g.design.flow.ending.detail}</span>
                    </div>
                  )}
                </div>
              )}
              {g.design.diagrams?.map(d => <DiagramView key={d.title} d={d} />)}
            </div>
          </section>
        )}

        {/* ===== Cards ===== */}
        {g.cards && (
          <section id="cards" className="g-section g-section-alt" aria-labelledby="cards-title">
            <div className="g-wrap">
              <Head id="cards" n={num('cards')} kicker="Cards" title={g.cards.title} lead={<p>{g.cards.intro}</p>} />
              <div className="g-cardgrid">
                {g.cards.items.map((c, i) => (
                  <article key={c.title} className="g-card g-fx rv" style={{ '--d': `${(i % 3) * 70}ms` } as CSSProperties}>
                    <div className="g-fx-media">
                      {c.media.video ? <Clip media={c.media} /> : <img src={c.media.src} alt={c.title} loading="lazy" />}
                    </div>
                    <div className="g-fx-body">
                      <h3>{c.title}</h3>
                      <p>{c.body}</p>
                    </div>
                  </article>
                ))}
              </div>
              {g.cards.credit && <p className="g-fx-credit">{g.cards.credit}</p>}
            </div>
          </section>
        )}

        {/* ===== Level design ===== */}
        {g.levels && (
          <section id="levels" className="g-section g-section-alt" aria-labelledby="levels-title">
            <div className="g-wrap">
              <Head id="levels" n={num('levels')} kicker={g.levels.kicker ?? 'Level design'} title={g.levels.title ?? 'Levels'} lead={<p>{g.levels.intro}</p>} />
              {g.levels.principles && (
                <ul className="g-principles rv">
                  {g.levels.principles.map((p, i) => (
                    <li key={p}><span aria-hidden>{String(i + 1).padStart(2, '0')}</span>{p}</li>
                  ))}
                </ul>
              )}
              {g.levels.items && (
                <div className="g-runs">
                  {g.levels.items.map(l => (
                    <article key={l.name} className={`g-card g-run rv${l.media ? '' : ' g-run-text'}`}>
                      {l.media && <Shot media={l.media} alt={l.name} onOpen={open} className="g-run-media" />}
                      <div className="g-run-body">
                        <h3>{l.name}</h3>
                        <p>{l.detail}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {(g.levels.charts || g.levels.rules) && (
                <div className={g.levels.rules ? 'g-two-one' : undefined}>
                  {g.levels.charts?.map(c => <Chart key={c} id={c} />)}
                  {g.levels.rules && (
                    <div className="g-card g-panel g-rules rv">
                      <div className="g-panel-title">Blockout rules</div>
                      <h3>{g.levels.rules.title}</h3>
                      <ol>{g.levels.rules.items.map(r => <li key={r}>{r}</li>)}</ol>
                    </div>
                  )}
                </div>
              )}
              {g.levels.diagrams?.map(d => <DiagramView key={d.title} d={d} />)}
              {g.levels.formula && (
                <div className="g-card g-formula rv">
                  <div className="g-panel-title">{g.levels.formula.title}</div>
                  <code>{g.levels.formula.expr}</code>
                  <p>{g.levels.formula.detail}</p>
                </div>
              )}
              {g.levels.table && (
                <div className="g-card g-panel rv">
                  <table className="gp-table">
                    <thead>
                      <tr>{g.levels.table.headers.map(h => <th key={h} scope="col">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {g.levels.table.rows.map(r => (
                        <tr key={r.join('|')}>
                          {r.map((c, i) => i === 0 ? <th key={i} scope="row">{g.levels!.table!.rowPrefix ?? ''}{c}</th> : <td key={i}>{c}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ===== Balance ===== */}
        {g.balance && (
          <section id="balance" className="g-section" aria-labelledby="balance-title">
            <div className="g-wrap">
              <Head id="balance" n={num('balance')} kicker={g.balance.kicker ?? 'Pacing and balance'} title={g.balance.title ?? 'Charted before playtesting'} lead={g.balance.intro.map(p => <p key={p}>{p}</p>)} />
              {g.balance.stats && <Numbers items={g.balance.stats} still={still} compact />}
              {g.balance.charts.map(c => <Chart key={c} id={c} />)}
            </div>
          </section>
        )}

        {/* ===== Systems ===== */}
        {g.systems && g.systems.length > 0 && (
          <section id="systems" className="g-section g-section-alt" aria-labelledby="systems-title">
            <div className="g-wrap">
              <Head id="systems" n={num('systems')} kicker="Systems" title="How it's built" lead={g.systemsIntro && <p>{g.systemsIntro}</p>} />
              <div className="g-features">
                {featured.map((s, i) => (
                  <article key={s.title} className={`g-feature rv${i % 2 ? ' g-feature-flip' : ''}`}>
                    <Shot media={s.media!} alt={s.title} onOpen={open} className="g-feature-media" />
                    <div className="g-feature-body">
                      <span className="g-feature-num">{String(i + 1).padStart(2, '0')}</span>
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                      {s.steps && <Steps steps={s.steps} />}
                      {s.focus && <p className="g-focus"><span>Implementation</span>{s.focus}</p>}
                    </div>
                  </article>
                ))}
              </div>
              {plain.length > 0 && (
                <div className="g-plain-systems">
                  {plain.map((s, i) => (
                    <article key={s.title} className="g-card g-panel rv">
                      <span className="g-feature-num">{String(featured.length + i + 1).padStart(2, '0')}</span>
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                      {s.steps && <Steps steps={s.steps} />}
                      {s.focus && <p className="g-focus"><span>Implementation</span>{s.focus}</p>}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ===== Development ===== */}
        {g.history && (
          <section id="development" className="g-section" aria-labelledby="development-title">
            <div className="g-wrap">
              <Head id="development" n={num('development')} kicker="Development" title={g.history.title ?? 'From prototype to demo'} lead={g.history.intro && <p>{g.history.intro}</p>} />
              {g.history.stats && <Numbers items={g.history.stats} still={still} compact />}
              <ol className="g-timeline">
                {g.history.milestones.map((m, i) => (
                  <li key={m.label} className="rv" style={{ '--d': `${i * 70}ms` } as CSSProperties}>
                    <span className="g-timeline-dot" aria-hidden />
                    <article className="g-card g-milestone">
                      {m.media
                        ? <Shot media={m.media} alt={m.title} onOpen={open} className="g-milestone-media" />
                        : g.history!.milestones.some(x => x.media) && <div className="g-milestone-media g-milestone-empty" aria-hidden><span>No capture</span></div>}
                      <div className="g-milestone-body">
                        <div className="g-milestone-meta"><b>{m.label}</b><span>{m.date}</span></div>
                        <h3>{m.title}</h3>
                        <p>{m.detail}</p>
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ===== In public ===== */}
        {g.exhibited && (
          <section id="public" className="g-section g-section-alt" aria-labelledby="public-title">
            <div className="g-wrap">
              <Head id="public" n={num('public')} kicker="In public" title={g.exhibited.title} />
              <div className="g-exhibit">
                <div className="g-card g-exhibit-text rv">
                  {g.exhibited.body.map(p => <p key={p}>{p}</p>)}
                </div>
                {g.exhibited.media.map(m => <Shot key={m.src} media={m} alt={m.caption ?? g.title} onOpen={open} className="g-exhibit-media rv" />)}
              </div>
            </div>
          </section>
        )}

        {g.sections?.map((sec, i) => (
          <section key={sec.heading} id={`extra-${i}`} className="g-section" aria-labelledby={`extra-${i}-title`}>
            <div className="g-wrap">
              <Head id={`extra-${i}`} n={num(`extra-${i}`)} kicker={sec.heading} title={sec.heading} lead={<p>{sec.body}</p>} />
            </div>
          </section>
        ))}

        </details>

        {/* ===== Gallery ===== */}
        {g.gallery && g.gallery.length > 0 && (
          <section id="gallery" className="g-section" aria-labelledby="gallery-title">
            <div className="g-wrap">
              <Head id="gallery" n={num('gallery')} kicker="Gallery" title="Screens" />
              <div className="g-gallery">
                {g.gallery.map((m, i) => <Shot key={m.src} media={m} alt={`${g.title} screenshot ${i + 1}`} onOpen={open} className="rv" />)}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="g-wrap g-end">
        {g.credits && <p className="g-credits">{g.credits}</p>}
        {next && nextPage && (
          <Link to={`/game/${next.slug}`} className="g-next" style={{ '--next': nextPage.hero && !nextPage.hero.video ? `url(${nextPage.hero.src})` : 'none' } as CSSProperties}>
            <span className="g-next-label">Next project →</span>
            <span className="g-next-title">{next.title}</span>
            <span className="g-next-pitch">{nextPage.pitch}</span>
          </Link>
        )}
        <div className="g-end-links">
          <Link to="/" className="g-btn">← Back to the maze</Link>
          <Link to="/cv?section=games" className="g-btn">All projects</Link>
        </div>
      </footer>

      <Lightbox media={lightbox} onClose={close} />
      {playing && g.embed && <PlayOverlay embed={g.embed} title={g.title} onClose={closePlay} />}
    </div>
  );
}
