import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import GameplayPreview from '../components/GameplayPreview';
import {
  personalInfo, professionalSummary, coreStrengths, stats, projects, experiences, skills, education, researchRoles,
  teaching, FEATURED_SLUGS, portfolioHeadline, projectEvidence, researchLinks, sourceExamples, type Project,
} from '../data/portfolio';
import { GAME_SLUGS } from '../data/games';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';
import '../styles/clay-pages.css';
import '../styles/cv.css';

const CV_URL = `${import.meta.env.BASE_URL}cv.pdf`;

const SECTIONS = [
  { id: 'games', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

const isGameRole = (role: string) => /game/i.test(role);

function SectionTitle({ n, title, id }: { n: string; title: string; id: string }) {
  return (
    <div className="cv-section-title">
      <span className="cv-section-num" aria-hidden>{n}</span>
      <h2 id={id}>{title}</h2>
      <span className="cv-section-rule" aria-hidden />
    </div>
  );
}

function GameCard({ p, featured }: { p: Project; featured?: boolean }) {
  const evidence = projectEvidence[p.slug];
  return (
    <article className={`mz-box cv-game${featured ? ' cv-game-featured' : ''}`}>
      <Link to={`/game/${p.slug}`} className="cv-game-media" aria-label={`${p.title} case study`}>
        <img src={p.images[0]} alt="" loading="lazy" />
        {p.duration && <span className="cv-game-year">{p.duration}</span>}
      </Link>
      <div className="cv-game-body">
        <div className="cv-game-engine">{p.technologies[0]}</div>
        <h3><Link to={`/game/${p.slug}`}>{p.title}</Link></h3>
        <div className="cv-game-sub">{featured && evidence ? evidence.focus : p.subtitle}</div>
        {featured && <p>{p.description}</p>}
        {featured && evidence && <p className="cv-game-proof">{evidence.result}</p>}
        <div className="cv-chips">
          {p.role.slice(0, 2).map(r => <span key={r} className="cv-chip cv-chip-gold">{r}</span>)}
        </div>
        <div className="cv-game-links">
          <Link to={`/game/${p.slug}`} className="cv-link">Case study →</Link>
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="cv-link">Play ↗</a>}
        </div>
      </div>
    </article>
  );
}

export default function CvPage() {
  useClayBody();
  const location = useLocation();
  useEffect(() => {
    const section = new URLSearchParams(location.search).get('section');
    const frame = requestAnimationFrame(() => {
      if (section) document.getElementById(section)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.search]);
  const games = GAME_SLUGS.map(s => projects.find(p => p.slug === s)).filter((p): p is Project => p !== undefined);
  const featuredGames = FEATURED_SLUGS.map(s => games.find(p => p.slug === s)).filter((p): p is Project => p !== undefined);
  const moreGames = games.filter(p => !FEATURED_SLUGS.includes(p.slug));
  const other = projects.filter(p => !p.hidden && !GAME_SLUGS.includes(p.slug));
  const msc = education[0];

  return (
    <div className="cp-root cv">
      <nav className="mz-box cv-nav" aria-label="CV">
        <Link to="/cv" className="cv-nav-name" aria-label="Alejandro Quijada Leyton, overview" onClick={() => window.scrollTo(0, 0)}>AQL</Link>
        <div className="cv-nav-links">
          {SECTIONS.map(s => <a key={s.id} href={`#/cv?section=${s.id}`} onClick={e => { e.preventDefault(); scrollToSection(s.id); }}>{s.label}</a>)}
        </div>
        <div className="cv-nav-actions">
          <a href={`mailto:${personalInfo.email}`} className="cv-btn cv-btn-ghost">Contact</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="cv-btn cv-btn-gold">CV ↓</a>
          <Link to="/" className="cv-btn cv-btn-ghost cv-nav-maze">Maze ↗</Link>
        </div>
      </nav>

      <header className="cv-hero">
        <div className="cv-hero-main">
          <div className="cv-status"><span className="cv-dot" aria-hidden /> Open to gameplay programming and technical design roles</div>
          <h1 className="cv-name">{personalInfo.name}</h1>
          <p className="cv-role-label">{personalInfo.title} · Unity / C# · Unreal / C++</p>
          <p className="cv-roles">{portfolioHeadline}</p>
          <p className="cv-summary">{professionalSummary}</p>
          <div className="cv-actions">
            <a href="#/cv?section=games" onClick={e => { e.preventDefault(); scrollToSection('games'); }} className="cv-btn cv-btn-gold">View projects ↓</a>
            <a href={`mailto:${personalInfo.email}`} className="cv-btn">Email me</a>
          </div>
        </div>
        <GameplayPreview />
      </header>

      <main>
        <section className="cv-section" aria-labelledby="games">
          <SectionTitle n="01" title="Selected projects" id="games" />
          <p className="cv-section-intro">Three views of my work: gameplay architecture, technical design, and commercial production.</p>
          <div className="cv-featured">
            {featuredGames.map(p => <GameCard key={p.slug} p={p} featured />)}
          </div>
          <h3 className="cv-subhead">More games &amp; research</h3>
          <div className="cv-game-grid">
            {moreGames.map(p => <GameCard key={p.slug} p={p} />)}
          </div>

          {other.length > 0 && (
            <>
              <h3 className="cv-subhead">Other technical work</h3>
              <div className="cv-other">
                {other.map(p => (
                  <Link key={p.slug} to={`/game/${p.slug}`} className="mz-box cv-other-card">
                    <span className="cv-other-title">{p.title}</span>
                    <span className="cv-other-sub">{p.subtitle}</span>
                    <span className="cv-link">Details →</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="cv-section cv-evidence" aria-labelledby="evidence">
          <h2 id="evidence">Code &amp; research</h2>
          <p className="cv-section-intro">Public source from this portfolio, alongside the research behind Eye-Search.</p>
          <div className="cv-evidence-grid">
            {sourceExamples.map(s => (
              <article key={s.filename} className="cv-evidence-card">
                <span className="cv-game-engine">Portfolio source · TypeScript</span>
                <h3>{s.title}</h3><p>{s.description}</p>
                <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(s.source)}`} download={s.filename} className="cv-link">Download source ↓</a>
                <details className="cv-source"><summary>Read the code</summary><pre tabIndex={0} aria-label={`${s.title} source code`}><code>{s.source}</code></pre></details>
              </article>
            ))}
            <article className="cv-evidence-card">
              <span className="cv-game-engine">Eye-Search · HCI research</span>
              <h3>Design informed by research</h3>
              {researchLinks.map(l => <p key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="cv-link">{l.label} ↗</a><small>{l.description}</small></p>)}
            </article>
          </div>
        </section>

        <details className="cv-section cv-background">
          <summary>Background at a glance <span>Engines, training, and core strengths</span></summary>
          <aside className="cv-sheet" aria-label="Summary">
          <div className="mz-speaker">Character sheet</div>
          <dl className="cv-sheet-facts">
            <div><dt>Class</dt><dd>{personalInfo.titles[0]}</dd></div>
            <div><dt>Engines</dt><dd>Unity · Unreal Engine 5</dd></div>
            {msc && <div><dt>Training</dt><dd>{msc.degree}</dd></div>}
            <div><dt>Contact</dt><dd><a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a></dd></div>
          </dl>
          <div className="cv-stats">
            {stats.map(s => (
              <div key={s.label} className="cv-stat">
                <span className="cv-stat-value">{s.value}</span>
                <span className="cv-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="cv-sheet-sub">Core strengths</div>
          <ul className="cv-strengths">
            {coreStrengths.map(s => <li key={s}>{s}</li>)}
          </ul>
          </aside>
        </details>

        <section className="cv-section" aria-labelledby="experience">
          <SectionTitle n="02" title="Experience" id="experience" />
          <ol className="cv-timeline">
            {experiences.map(e => (
              <li key={`${e.company}-${e.period}`} className={isGameRole(e.role) ? 'is-game' : ''}>
                <span className="cv-node" aria-hidden />
                <article className="mz-box cv-job">
                  <header className="cv-job-head">
                    <div>
                      <h3>
                        {e.role}
                        {isGameRole(e.role) && <span className="cv-chip cv-chip-gold cv-job-tag">Game dev</span>}
                      </h3>
                      <div className="cv-job-company">
                        {e.link ? <a href={e.link} target="_blank" rel="noopener noreferrer">{e.company}</a> : e.company}
                      </div>
                    </div>
                    <div className="cv-job-when">
                      <span>{e.period}</span>
                      {e.location && <span className="cv-job-where">{e.location}</span>}
                    </div>
                  </header>
                  <ul className="cv-bullets">
                    {e.description.map(d => <li key={d}>{d}</li>)}
                  </ul>
                  <div className="cv-chips">
                    {e.technologies.map(t => <span key={t} className="cv-chip">{t}</span>)}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section className="cv-section" aria-labelledby="skills">
          <SectionTitle n="03" title="Skills" id="skills" />
          <div className="cv-skills">
            {skills.map(c => (
              <div key={c.category} className="mz-box cv-skill">
                <h3>{c.category}</h3>
                <div className="cv-chips">
                  {c.items.map(i => <span key={i} className="cv-chip">{i}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="cv-section" aria-labelledby="education">
          <SectionTitle n="04" title="Education & research" id="education" />
          <div className="cv-edu">
            {education.map(e => (
              <article key={e.degree} className="mz-box cv-edu-card">
                <div className="cv-edu-period">{e.period}</div>
                <h3>{e.degree}</h3>
                <div className="cv-edu-inst">{e.institution}</div>
                {e.honors && <div className="cv-chip cv-chip-gold cv-honors">{e.honors}</div>}
                {e.description && <p>{e.description}</p>}
              </article>
            ))}
          </div>

          <div className="cv-research">
            <div className="mz-box cv-research-col">
              <h3 className="cv-subhead">Research roles</h3>
              <ul className="cv-plain">
                {researchRoles.map(r => (
                  <li key={r.title}>
                    <strong>{r.title}</strong>
                    <span>{r.institution}</span>
                    <span className="cv-muted">{r.period}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mz-box cv-research-col">
              <h3 className="cv-subhead">Teaching</h3>
              <ul className="cv-plain">
                <li>
                  <strong>{teaching.title}</strong>
                  <span>{teaching.institution}</span>
                  <span className="cv-muted">{teaching.period}</span>
                </li>
              </ul>
              <ul className="cv-bullets">
                {teaching.responsibilities.map(r => <li key={r}>{r}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="mz-box cv-cta">
        <div>
          <h2 className="cv-cta-title">Let's build something playable</h2>
          <p>Open to gameplay programming, game design and level design roles.</p>
        </div>
        <div className="cv-actions">
          <a href={`mailto:${personalInfo.email}`} className="cv-btn cv-btn-gold">Email me</a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="cv-btn">LinkedIn</a>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="cv-btn">GitHub</a>
          <button type="button" className="cv-btn" onClick={() => window.print()}>Print / PDF</button>
          <Link to="/" className="cv-btn">Enter the maze</Link>
        </div>
      </footer>
      <p className="cv-copy">© {new Date().getFullYear()} {personalInfo.name}</p>
    </div>
  );
}
