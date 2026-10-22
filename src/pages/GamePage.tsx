import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../data/portfolio';
import { GAME_SLUGS, getGamePage, type ChartId, type Diagram, type GameStep, type Media } from '../data/games';
import { IntensityChart, SlotsDiagram, WinRateChart } from '../components/game/BalanceCharts';
import { useClayBody } from '../components/clay/useClayBody';
import ClayTopbar from '../components/clay/ClayTopbar';
import '../styles/maze.css';
import '../styles/clay-pages.css';
import '../styles/cv.css';
import '../styles/game-page.css';
import '../styles/game-case.css';

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="gp-section">
      <div className="gp-section-title">
        <span className="gp-section-num" aria-hidden>{n}</span>
        <h2>{title}</h2>
        <span className="gp-section-rule" aria-hidden />
      </div>
      {children}
    </section>
  );
}

function MediaFrame({ media, alt }: { media: Media; alt: string }) {
  return (
    <figure className="gp-media">
      <div className="gp-media-frame">
        {media.video
          ? <video src={media.src} autoPlay muted loop playsInline controls />
          : <img src={media.src} alt={media.caption ?? alt} loading="lazy" />}
      </div>
      {media.caption && <figcaption>{media.caption}</figcaption>}
    </figure>
  );
}

// Loop diagram: steps placed around a ring with arrows between them.
// Falls back to a vertical list on narrow screens (CSS).
function LoopRing({ steps, label, size = 'lg' }: { steps: GameStep[]; label: string; size?: 'lg' | 'sm' }) {
  const n = steps.length;
  const R = 41; // ring radius as % of the box
  const pos = (i: number, offset = 0) => {
    const a = ((i + offset) / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * R, y: 50 + Math.sin(a) * R, deg: (a * 180) / Math.PI };
  };
  return (
    <figure className={`gp-ring gp-ring-${size}`} aria-label={label}>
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
    <figure className={`mz-box gp-diagram gp-dg gp-dg-${d.kind}`}>
      <div className="gp-diagram-title">{d.title}</div>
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
  return (
    <div className="mz-box gp-diagram gp-chart">
      {id === 'intensity' && <><div className="gp-diagram-title">Campaign intensity</div><IntensityChart /></>}
      {id === 'winrate' && <><div className="gp-diagram-title">Simulated win rate by run</div><WinRateChart /></>}
      {id === 'slots' && <><div className="gp-diagram-title">Master table plan</div><SlotsDiagram /></>}
    </div>
  );
}

function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="gp-numbers">
      {items.map(s => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function GamePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const project = projects.find(p => p.slug === slug);
  useClayBody();

  useEffect(() => {
    window.scrollTo({ top: 0 });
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

  // Number sections in the order they actually appear.
  let n = 0;
  const num = () => String(++n).padStart(2, '0');

  return (
    <div className="cp-root gp">
      <ClayTopbar />

      <header className="gp-hero">
        <div className="gp-hero-text">
          <div className="gp-status">{g.status}</div>
          <h1 className="gp-title">{g.title}</h1>
          <p className="gp-pitch">{g.pitch}</p>
          <div className="gp-tags">
            {g.tags.map(t => <span key={t} className="cv-chip">{t}</span>)}
          </div>
          {g.links.length > 0 && (
            <div className="gp-actions">
              {g.links.map((l, i) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`cv-btn${i === 0 ? ' cv-btn-gold' : ''}`}>
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
        {g.hero && <MediaFrame media={g.hero} alt={`${g.title} screenshot`} />}
      </header>

      <dl className="gp-facts">
        {g.facts.map(f => (
          <div key={f.label} className="mz-stat">
            <dt className="mz-stat-label">{f.label}</dt>
            <dd className="mz-stat-value">{f.value}</dd>
          </div>
        ))}
      </dl>

      {g.glance && (
        <div className="gp-glance">
          {g.glance.map(c => (
            <div key={c.title} className="mz-box gp-glance-card">
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      )}

      {g.numbers && <Stats items={g.numbers} />}

      {g.pillars && (g.pillarNotes ? (
        <section className="gp-pillar-cards" aria-label="Design pillars">
          <span className="mz-speaker">Design pillars</span>
          <ol>
            {g.pillars.map((p, i) => (
              <li key={p} className="mz-box">
                <strong>{p}</strong>
                {g.pillarNotes?.[i] && <span>{g.pillarNotes[i]}</span>}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="gp-pillars" aria-label="Design pillars">
          <span className="mz-speaker">Design pillars</span>
          <ol>
            {g.pillars.map(p => <li key={p}>{p}</li>)}
          </ol>
        </div>
      ))}

      <Section n={num()} title="About the game">
        <div className="gp-two">
          <div className="mz-box gp-card">
            <h3>Concept</h3>
            <p>{g.about.concept}</p>
          </div>
          {g.about.context && (
            <div className="mz-box gp-card">
              <h3>Context</h3>
              <p>{g.about.context}</p>
            </div>
          )}
        </div>
      </Section>

      {g.myWork.length > 0 && (
        <Section n={num()} title="My work">
          <div className="mz-box gp-card gp-mywork">
            {g.myWorkIntro && <p className="gp-lead">{g.myWorkIntro}</p>}
            <ul className="gp-list">
              {g.myWork.map(w => <li key={w}>{w}</li>)}
            </ul>
            {g.output && (
              <p className="gp-output"><span className="mz-speaker">Output</span> {g.output}</p>
            )}
          </div>
        </Section>
      )}

      {g.design && (
        <Section n={num()} title="Game design">
          <div className="gp-prose">
            {g.design.intro.map(p => <p key={p}>{p}</p>)}
          </div>

          {(g.design.coreLoop || g.design.metaLoop) && (
            <div className={`gp-loops${g.design.metaLoop ? ' gp-loops-two' : ''}`}>
              {g.design.coreLoop && (
                <div className="mz-box gp-diagram">
                  <div className="gp-diagram-title">Core loop</div>
                  <LoopRing steps={g.design.coreLoop} label="Core loop" />
                </div>
              )}
              {g.design.metaLoop && (
                <div className="mz-box gp-diagram">
                  <div className="gp-diagram-title">Meta progression</div>
                  <LoopRing steps={g.design.metaLoop} label="Meta loop" />
                </div>
              )}
            </div>
          )}

          {g.design.flow && (
            <div className="mz-box gp-diagram gp-flow-wrap">
              <div className="gp-diagram-title">Flow of a run</div>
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
        </Section>
      )}

      {g.levels && (
        <Section n={num()} title="Level design">
          <p className="gp-prose gp-lead">{g.levels.intro}</p>
          {g.levels.principles && (
            <ul className="gp-principles">
              {g.levels.principles.map(p => <li key={p} className="mz-box">{p}</li>)}
            </ul>
          )}
          {(g.levels.charts || g.levels.rules) && (
            <div className={g.levels.rules ? 'gp-split' : undefined}>
              {g.levels.charts?.map(c => <Chart key={c} id={c} />)}
              {g.levels.rules && (
                <div className="mz-box gp-card gp-rules">
                  <h3>{g.levels.rules.title}</h3>
                  <ol>{g.levels.rules.items.map(r => <li key={r}>{r}</li>)}</ol>
                </div>
              )}
            </div>
          )}
          {g.levels.diagrams?.map(d => <DiagramView key={d.title} d={d} />)}
          {g.levels.formula && (
            <div className="mz-box gp-card gp-formula">
              <h3>{g.levels.formula.title}</h3>
              <code>{g.levels.formula.expr}</code>
              <p>{g.levels.formula.detail}</p>
            </div>
          )}
          {g.levels.items && (
            <div className="gp-cards">
              {g.levels.items.map(l => (
                <article key={l.name} className="mz-box gp-card">
                  {l.media && <MediaFrame media={l.media} alt={l.name} />}
                  <h3>{l.name}</h3>
                  <p>{l.detail}</p>
                </article>
              ))}
            </div>
          )}
          {g.levels.table && (
            <div className="mz-box gp-table-wrap">
              <table className="gp-table">
                <thead>
                  <tr>{g.levels.table.headers.map(h => <th key={h} scope="col">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {g.levels.table.rows.map(r => (
                    <tr key={r.join('|')}>
                      {r.map((c, i) => i === 0 ? <th key={i} scope="row">Level {c}</th> : <td key={i}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      )}

      {g.balance && (
        <Section n={num()} title="Pacing and balance">
          <div className="gp-prose">{g.balance.intro.map(p => <p key={p}>{p}</p>)}</div>
          {g.balance.stats && <Stats items={g.balance.stats} />}
          {g.balance.charts.map(c => <Chart key={c} id={c} />)}
        </Section>
      )}

      {g.systems && (
        <Section n={num()} title="Systems">
          {g.systemsIntro && <p className="gp-prose gp-lead">{g.systemsIntro}</p>}
          <div className="gp-systems">
            {g.systems.map((s, i) => (
              <article key={s.title} className="mz-box gp-system">
                <div className="gp-system-head">
                  <span className="gp-system-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3>
                </div>
                {s.media && <MediaFrame media={s.media} alt={s.title} />}
                <p>{s.body}</p>
                {s.steps && <Steps steps={s.steps} />}
                {s.focus && <p className="gp-focus"><span>Implementation focus</span>{s.focus}</p>}
              </article>
            ))}
          </div>
        </Section>
      )}

      {g.history && (
        <Section n={num()} title="Development">
          {g.history.intro && <p className="gp-prose gp-lead">{g.history.intro}</p>}
          {g.history.stats && <Stats items={g.history.stats} />}
          <ol className="gp-timeline">
            {g.history.milestones.map(m => (
              <li key={m.label}>
                <span className="gp-timeline-node" aria-hidden />
                <article className="mz-box gp-milestone">
                  <div className="gp-milestone-text">
                    <div className="gp-milestone-meta"><strong>{m.label}</strong><span>{m.date}</span></div>
                    <h3>{m.title}</h3>
                    <p>{m.detail}</p>
                  </div>
                  {m.media && <MediaFrame media={m.media} alt={m.title} />}
                </article>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {g.exhibited && (
        <Section n={num()} title={g.exhibited.title}>
          <div className="gp-exhibit">
            <div className="mz-box gp-card">
              {g.exhibited.body.map(p => <p key={p}>{p}</p>)}
            </div>
            {g.exhibited.media.map(m => <MediaFrame key={m.src} media={m} alt={m.caption ?? g.title} />)}
          </div>
        </Section>
      )}

      {g.sections?.map(sec => (
        <Section key={sec.heading} n={num()} title={sec.heading}>
          <div className="mz-box gp-card">
            <p>{sec.body}</p>
          </div>
        </Section>
      ))}

      {g.gallery && g.gallery.length > 0 && (
        <Section n={num()} title="Gallery">
          <div className="gp-gallery">
            {g.gallery.map((m, i) => (
              <a key={m.src} href={m.src} target="_blank" rel="noopener noreferrer" className="gp-gallery-item">
                <MediaFrame media={m} alt={`${g.title} screenshot ${i + 1}`} />
              </a>
            ))}
          </div>
        </Section>
      )}

      {g.credits && <p className="cp-credits">{g.credits}</p>}

      <nav className="gp-pager" aria-label="Other games">
        {prev && (
          <Link to={`/game/${prev.slug}`} className="mz-box gp-pager-card">
            <span className="gp-pager-dir">← Previous</span>
            <span className="gp-pager-title">{prev.title}</span>
          </Link>
        )}
        {next && (
          <Link to={`/game/${next.slug}`} className="mz-box gp-pager-card gp-pager-next">
            <span className="gp-pager-dir">Next →</span>
            <span className="gp-pager-title">{next.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
