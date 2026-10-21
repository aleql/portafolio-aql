import { Link } from 'react-router-dom';
import {
  personalInfo, professionalSummary, coreStrengths, projects, experiences, skills, education, researchRoles,
} from '../data/portfolio';
import { GAME_SLUGS } from '../data/games';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';
import '../styles/clay-pages.css';

const CV_URL = 'https://raw.githubusercontent.com/aleql/portafolio-aql/main/public/cv.pdf';

export default function CvPage() {
  useClayBody();
  const games = GAME_SLUGS.map(s => projects.find(p => p.slug === s)).filter(p => p !== undefined);
  const other = projects.filter(p => !p.hidden && !GAME_SLUGS.includes(p.slug));

  return (
    <div className="cp-root">
      <nav className="cp-topbar" aria-label="Site">
        <Link to="/" className="mz-box">← Enter the maze</Link>
      </nav>

      <header className="cp-hero">
        <h1 className="cp-title">{personalInfo.name}</h1>
        <p className="cp-pitch">{personalInfo.titles.join(' · ')}</p>
        <nav className="mz-box mz-commands mz-commands-row cp-links" aria-label="Contact">
          <a href={`mailto:${personalInfo.email}`}>EMAIL</a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LINKEDIN</a>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GITHUB</a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer">CV (PDF)</a>
        </nav>
      </header>

      <section className="cp-section">
        <div className="mz-box cp-text">
          <span className="mz-speaker">About</span>
          <p>{professionalSummary}</p>
          <ul className="cp-list cp-list-cream">
            {coreStrengths.map(s => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </section>

      <section className="cp-section">
        <h2 className="cp-banner">Games</h2>
        <div className="cp-game-grid">
          {games.map(p => (
            <Link key={p.slug} to={`/game/${p.slug}`} className="mz-box cp-game-card">
              <div className="cp-game-img" style={{ backgroundImage: `url(${p.images[0]})` }} />
              <div className="cp-game-body">
                <h3>{p.title}</h3>
                <div className="cp-game-sub">{p.subtitle}</div>
                <p>{p.description}</p>
                <div className="cp-game-meta">{p.role.join(' · ')} · {p.duration}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {other.length > 0 && (
        <section className="cp-section">
          <h2 className="cp-banner">Other technical work</h2>
          <div className="cp-cards">
            {other.map(p => (
              <Link key={p.slug} to={`/game/${p.slug}`} className="mz-box cp-card cp-card-link">
                <h3>{p.title}</h3>
                <div className="cp-game-sub">{p.subtitle}</div>
                <p>{p.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="cp-section">
        <h2 className="cp-banner">Experience</h2>
        <div className="cp-timeline">
          {experiences.map(e => (
            <article key={`${e.company}-${e.period}`} className="mz-box cp-job">
              <div className="cp-job-head">
                <div>
                  <h3>{e.role}</h3>
                  <div className="cp-job-company">
                    {e.link ? <a href={e.link} target="_blank" rel="noopener noreferrer">{e.company}</a> : e.company}
                  </div>
                </div>
                <div className="cp-job-when">
                  <div>{e.period}</div>
                  {e.location && <div className="cp-job-where">{e.location}</div>}
                </div>
              </div>
              <ul className="cp-list">
                {e.description.map(d => <li key={d}>{d}</li>)}
              </ul>
              <div className="cp-pills">
                {e.technologies.map(t => <span key={t} className="cp-pill">{t}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cp-section">
        <h2 className="cp-banner">Skills</h2>
        <div className="cp-cards">
          {skills.map(c => (
            <div key={c.category} className="mz-box cp-card">
              <h3>{c.category}</h3>
              <div className="cp-pills">
                {c.items.map(i => <span key={i} className="cp-pill">{i}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cp-section">
        <h2 className="cp-banner">Education and research</h2>
        <div className="cp-cards">
          {education.map(e => (
            <div key={e.degree} className="mz-box cp-card">
              <h3>{e.degree}</h3>
              <div className="cp-game-sub">{e.institution} · {e.period}</div>
              {e.honors && <p className="cp-honors">{e.honors}</p>}
              {e.description && <p>{e.description}</p>}
            </div>
          ))}
          {researchRoles.map(r => (
            <div key={r.title} className="mz-box cp-card">
              <h3>{r.title}</h3>
              <div className="cp-game-sub">{r.institution} · {r.period}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="cp-footer">
        <Link to="/" className="mz-box">← Enter the maze</Link>
        <span>© {new Date().getFullYear()} {personalInfo.name}</span>
      </footer>
    </div>
  );
}
