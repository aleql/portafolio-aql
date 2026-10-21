import { Link } from 'react-router-dom';
import {
  personalInfo, professionalSummary, coreStrengths, stats, projects, experiences, skills, education, researchRoles,
  teaching, type Project,
} from '../data/portfolio';
import { GAME_SLUGS } from '../data/games';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';
import '../styles/clay-pages.css';
import '../styles/cv.css';

const CV_URL = 'https://raw.githubusercontent.com/aleql/portafolio-aql/main/public/cv.pdf';

const SECTIONS = [
  { id: 'games', label: 'Games' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
];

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
  return (
    <article className={`mz-box cv-game${featured ? ' cv-game-featured' : ''}`}>
      <Link to={`/game/${p.slug}`} className="cv-game-media" aria-label={`${p.title} case study`}>
        <img src={p.images[0]} alt="" loading="lazy" />
        {p.duration && <span className="cv-game-year">{p.duration}</span>}
      </Link>
      <div className="cv-game-body">
        <div className="cv-game-engine">{p.technologies[0]}</div>
        <h3><Link to={`/game/${p.slug}`}>{p.title}</Link></h3>
        <div className="cv-game-sub">{p.subtitle}</div>
        {featured && <p>{p.description}</p>}
        <div className="cv-chips">
          {p.role.map(r => <span key={r} className="cv-chip cv-chip-gold">{r}</span>)}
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
  const games = GAME_SLUGS.map(s => projects.find(p => p.slug === s)).filter((p): p is Project => p !== undefined);
  const [featuredA, featuredB, ...moreGames] = games;
  const other = projects.filter(p => !p.hidden && !GAME_SLUGS.includes(p.slug));
  const msc = education[0];

  return (
    <div className="cp-root cv">
      <nav className="mz-box cv-nav" aria-label="CV">
        <button type="button" className="cv-nav-name" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>AQL</button>
        <div className="cv-nav-links">
          {SECTIONS.map(s => <a key={s.id} href={`#/cv`} onClick={e => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{s.label}</a>)}
        </div>
        <div className="cv-nav-actions">
          <button type="button" className="cv-btn cv-btn-ghost" onClick={() => window.print()}>Print / PDF</button>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="cv-btn cv-btn-ghost">Download CV</a>
          <Link to="/" className="cv-btn cv-btn-gold">Enter the maze</Link>
        </div>
      </nav>

      <header className="cv-hero">
        <div className="cv-hero-main">
          <div className="mz-plate cv-status"><span className="cv-dot" aria-hidden /> Open to gameplay programming, game design and level design roles</div>
          <h1 className="cv-name">{personalInfo.name}</h1>
          <p className="cv-roles">{personalInfo.titles.join(' · ')}</p>
          <p className="cv-summary">{professionalSummary}</p>
          <div className="cv-actions">
            <a href={`mailto:${personalInfo.email}`} className="cv-btn cv-btn-gold">Email me</a>
            <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="cv-btn">LinkedIn</a>
            <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="cv-btn">GitHub</a>
          </div>
        </div>

        <aside className="mz-box cv-sheet" aria-label="Summary">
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
      </header>

      <main>
        <section className="cv-section" aria-labelledby="games">
          <SectionTitle n="01" title="Games" id="games" />
          <div className="cv-featured">
            {featuredA && <GameCard p={featuredA} featured />}
            {featuredB && <GameCard p={featuredB} featured />}
          </div>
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

      <footer className="mz-box cv-cta">
        <div>
          <h2 className="cv-cta-title">Let's build something playable</h2>
          <p>Open to gameplay programming, game design and level design roles.</p>
        </div>
        <div className="cv-actions">
          <a href={`mailto:${personalInfo.email}`} className="cv-btn cv-btn-gold">Email me</a>
          <Link to="/" className="cv-btn">Enter the maze</Link>
        </div>
      </footer>
      <p className="cv-copy">© {new Date().getFullYear()} {personalInfo.name}</p>
    </div>
  );
}
