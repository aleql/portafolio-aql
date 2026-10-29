import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import GameplayPreview from '../components/GameplayPreview';
import {
  personalInfo, professionalSummary, coreStrengths, stats, projects, experiences, skills, education, researchRoles,
  teaching, FEATURED_SLUGS, portfolioHeadline, projectEvidence, researchLinks, sourceExamples,
  type Experience, type Project,
} from '../data/portfolio';
import { GAME_SLUGS } from '../data/games';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';
import '../styles/clay-pages.css';
import '../styles/cv.css';

const CV_URL = `${import.meta.env.BASE_URL}cv.pdf`;
const SECTIONS = [
  { id: 'games', label: 'Projects' },
  { id: 'evidence', label: 'Code & research' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
];

const PROJECT_PRESENTATION: Record<string, { category: string; status: string; theme: string }> = {
  'claws-cue-balls': { category: 'Gameplay architecture & level design', status: 'Playable demo', theme: 'amber' },
  kanamura: { category: 'Learning systems & technical design', status: 'Internship', theme: 'coral' },
  'bit-heroes-quest': { category: 'Commercial production & live services', status: 'Shipped game', theme: 'blue' },
};

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

function SectionTitle({ n, title, id, description }: { n: string; title: string; id: string; description: string }) {
  return (
    <header className="cv-section-title">
      <div>
        <span className="cv-eyebrow"><span aria-hidden>{n} /</span> {id === 'games' ? 'Selected work' : title}</span>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      <p>{description}</p>
    </header>
  );
}

function GameCard({ p, featured, index = 0 }: { p: Project; featured?: boolean; index?: number }) {
  const evidence = projectEvidence[p.slug];
  const presentation = PROJECT_PRESENTATION[p.slug];
  return (
    <article className={`cv-game${featured ? ' cv-game-featured' : ' cv-game-compact'}${featured && index === 0 ? ' cv-game-lead' : ''} cv-project-${presentation?.theme ?? 'teal'}`}>
      <Link to={`/game/${p.slug}`} className="cv-game-media" aria-label={`${p.title} case study`}>
        <img src={p.images[0]} alt={`${p.title} project artwork and gameplay`} loading="lazy" />
        {featured && <span className="cv-game-number" aria-hidden>{String(index + 1).padStart(2, '0')}</span>}
        <span className="cv-game-open" aria-hidden>Explore project ↗</span>
      </Link>
      <div className="cv-game-body">
        <div className="cv-game-meta">
          <span className="cv-game-engine">{p.technologies[0]}</span>
          {featured && presentation && <span className="cv-game-status">{presentation.status}</span>}
        </div>
        <h3><Link to={`/game/${p.slug}`}>{p.title}</Link></h3>
        <div className="cv-game-sub">{featured && presentation ? presentation.category : p.subtitle}</div>
        {featured && <p className="cv-game-description">{p.description}</p>}
        {featured && evidence && <div className="cv-game-proof"><span>Contribution in focus</span><p>{evidence.result}</p></div>}
        <div className="cv-game-bottom">
          <div className="cv-game-links">
            <Link to={`/game/${p.slug}`} className="cv-project-link">Read case study <span aria-hidden>↗</span></Link>
            {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="cv-play-link">Play ↗</a>}
          </div>
          {p.duration && <span className="cv-game-year">{p.duration}</span>}
        </div>
      </div>
    </article>
  );
}

function ExperienceRow({ job }: { job: Experience }) {
  const gameRole = /game/i.test(job.role);
  return (
    <li className={`cv-job${gameRole ? ' cv-job-game' : ''}`}>
      <div className="cv-job-company">
        <span className="cv-job-when">{job.period}</span>
        <h3>{job.link ? <a href={job.link} target="_blank" rel="noopener noreferrer">{job.company}</a> : job.company}</h3>
        {job.location && <span className="cv-job-where">{job.location}</span>}
        {gameRole && <span className="cv-job-tag">Game development</span>}
      </div>
      <div className="cv-job-body">
        <h4>{job.role}</h4>
        <ul className="cv-bullets">{job.description.slice(0, 2).map(d => <li key={d}>{d}</li>)}</ul>
        {job.description.length > 2 && (
          <details className="cv-job-details">
            <summary>More responsibilities</summary>
            <ul className="cv-bullets">{job.description.slice(2).map(d => <li key={d}>{d}</li>)}</ul>
          </details>
        )}
        <p className="cv-job-tools">{job.technologies.join(' · ')}</p>
      </div>
    </li>
  );
}

export default function CvPage() {
  useClayBody();
  const location = useLocation();
  const [active, setActive] = useState('games');

  useEffect(() => {
    const section = new URLSearchParams(location.search).get('section');
    const frame = requestAnimationFrame(() => {
      if (section) document.getElementById(section)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.search]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const current = [...SECTIONS].reverse().find(s => {
        const element = document.getElementById(s.id);
        return element && element.getBoundingClientRect().top <= 180;
      });
      setActive(current?.id ?? 'games');
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);

  const games = GAME_SLUGS.map(s => projects.find(p => p.slug === s)).filter((p): p is Project => p !== undefined);
  const featuredGames = FEATURED_SLUGS.map(s => games.find(p => p.slug === s)).filter((p): p is Project => p !== undefined);
  const moreGames = games.filter(p => !FEATURED_SLUGS.includes(p.slug));
  const other = projects.filter(p => !p.hidden && !GAME_SLUGS.includes(p.slug));

  return (
    <div className="cp-root cv">
      <a className="cv-skip" href="#/cv?section=games" onClick={e => { e.preventDefault(); scrollToSection('games'); }}>Skip to projects</a>
      <nav className="cv-nav" aria-label="Portfolio sections">
        <div className="cv-container cv-nav-inner">
          <Link to="/cv" className="cv-nav-name" aria-label="Alejandro Quijada Leyton, overview" onClick={() => window.scrollTo(0, 0)}>AQL<span aria-hidden>↗</span></Link>
          <div className="cv-nav-links">
            {SECTIONS.map(s => <a key={s.id} href={`#/cv?section=${s.id}`} aria-current={active === s.id ? 'location' : undefined} onClick={e => { e.preventDefault(); scrollToSection(s.id); }}>{s.label}</a>)}
          </div>
          <div className="cv-nav-actions">
            <a href={`mailto:${personalInfo.email}`} className="cv-nav-contact">Contact</a>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="cv-btn cv-btn-gold">CV ↓</a>
            <Link to="/" className="cv-nav-maze">Maze ↗</Link>
          </div>
        </div>
      </nav>

      <header className="cv-hero">
        <div className="cv-container cv-hero-grid">
          <div className="cv-hero-main">
            <div className="cv-status"><span className="cv-dot" aria-hidden /> Open to gameplay programming &amp; technical design</div>
            <p className="cv-role-label">Gameplay Programmer / Unity &amp; Unreal</p>
            <h1 className="cv-name">Alejandro<br />Quijada Leyton<span>.</span></h1>
            <p className="cv-roles">{portfolioHeadline}</p>
            <p className="cv-summary">{professionalSummary}</p>
            <div className="cv-actions">
              <a href="#/cv?section=games" onClick={e => { e.preventDefault(); scrollToSection('games'); }} className="cv-btn cv-btn-gold">Explore my work <span aria-hidden>↓</span></a>
              <a href={`mailto:${personalInfo.email}`} className="cv-hero-contact">Let's talk ↗</a>
            </div>
          </div>
          <div className="cv-hero-reel"><div className="cv-reel-label"><span>IN PLAY</span><span>01 / Claws &amp; Cue Balls</span></div><GameplayPreview /></div>
        </div>
        <div className="cv-container cv-hero-foot">
          <span className="cv-hero-foot-label">From design rules<br />to playable systems.</span>
          <dl className="cv-stats">{stats.slice(0, 3).map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
          <a href="#/cv?section=games" onClick={e => { e.preventDefault(); scrollToSection('games'); }} className="cv-scroll-note">Selected work below <span aria-hidden>↓</span></a>
        </div>
      </header>

      <main>
        <section id="games" className="cv-band cv-work" aria-labelledby="games-title">
          <div className="cv-container">
            <SectionTitle n="01" title="Selected projects" id="games" description="Gameplay architecture, technical design, and commercial production. A closer look at what I built and why." />
            <div className="cv-featured">{featuredGames.map((p, i) => <GameCard key={p.slug} p={p} featured index={i} />)}</div>
            <div className="cv-more-heading"><h3>More games &amp; research</h3><span>{moreGames.length} more projects to explore</span></div>
            <div className="cv-game-grid">{moreGames.map(p => <GameCard key={p.slug} p={p} />)}</div>
          </div>
        </section>

        <section id="evidence" className="cv-band cv-evidence" aria-labelledby="evidence-title">
          <div className="cv-container">
            <SectionTitle n="02" title="Under the hood" id="evidence" description="Source you can inspect. Research you can read. Engineering beyond the game client." />
            <div className="cv-evidence-grid">
              {sourceExamples.map((s, i) => (
                <article key={s.filename} className="cv-evidence-card">
                  <span className="cv-evidence-icon" aria-hidden>{i === 0 ? '</>' : '{ }'}</span>
                  <span className="cv-eyebrow">Source code / TypeScript</span>
                  <h3>{s.title}</h3><p>{s.description}</p>
                  <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(s.source)}`} download={s.filename} className="cv-link">Download source ↓</a>
                  <details className="cv-source"><summary>Read the code</summary><pre tabIndex={0} aria-label={`${s.title} source code`}><code>{s.source}</code></pre></details>
                </article>
              ))}
              <article className="cv-evidence-card cv-evidence-research">
                <span className="cv-evidence-icon" aria-hidden>↗</span>
                <span className="cv-eyebrow">Eye-Search / HCI research</span>
                <h3>Design informed<br />by research.</h3>
                {researchLinks.map(l => <div className="cv-research-link" key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a><p>{l.description}</p></div>)}
              </article>
            </div>
            {other.length > 0 && <div className="cv-technical-work">
              <div className="cv-more-heading"><h3>Other technical work</h3><span>Data, visualization &amp; backend engineering</span></div>
              <div className="cv-other">{other.map(p => <Link key={p.slug} to={`/game/${p.slug}`} className="cv-other-card">
                {p.images[0] && <img src={p.images[0]} alt="" loading="lazy" />}
                <div><span className="cv-eyebrow">{p.technologies.slice(0, 2).join(' / ')}</span><h4>{p.title}</h4><p>{p.subtitle}</p></div><span aria-hidden>↗</span>
              </Link>)}</div>
            </div>}
          </div>
        </section>

        <section id="experience" className="cv-band cv-experience" aria-labelledby="experience-title">
          <div className="cv-container cv-experience-layout">
            <SectionTitle n="03" title="Experience" id="experience" description="Game development, production software, and research. The teams and problems that shaped my work." />
            <div>
              <ol className="cv-timeline">{experiences.slice(0, 6).map(job => <ExperienceRow key={`${job.company}-${job.period}`} job={job} />)}</ol>
              {experiences.length > 6 && <details className="cv-earlier"><summary>Earlier experience <span>{experiences.length - 6} roles ↓</span></summary><ol className="cv-timeline">{experiences.slice(6).map(job => <ExperienceRow key={`${job.company}-${job.period}`} job={job} />)}</ol></details>}
            </div>
          </div>
        </section>

        <section id="skills" className="cv-band cv-skills-section" aria-labelledby="skills-title">
          <div className="cv-container">
            <SectionTitle n="04" title="The toolkit" id="skills" description="The engines, languages, and practices behind the work. Grounded in gameplay and informed by research." />
            <div className="cv-skills">{skills.map((category, i) => <article key={category.category} className="cv-skill"><span className="cv-skill-num" aria-hidden>{String(i + 1).padStart(2, '0')}</span><h3>{category.category}</h3><ul>{category.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div>
            <details className="cv-background"><summary>How I work <span>Core strengths ↓</span></summary><ul>{coreStrengths.map(s => <li key={s}>{s}</li>)}</ul></details>
          </div>
        </section>

        <section id="education" className="cv-band cv-education" aria-labelledby="education-title">
          <div className="cv-container">
            <SectionTitle n="05" title="Education & research" id="education" description="Computer science, game development, and the study of how people interact with both." />
            <div className="cv-edu">{education.map((item, i) => <article key={item.degree} className="cv-edu-card"><span className="cv-edu-index" aria-hidden>0{i + 1}</span><span className="cv-edu-period">{item.period}</span><h3>{item.degree}</h3><p className="cv-edu-inst">{item.institution}</p>{item.honors && <span className="cv-honors">{item.honors}</span>}{item.description && <p className="cv-edu-description">{item.description}</p>}</article>)}</div>
            <div className="cv-research">
              <div><h3>Research roles</h3><ul className="cv-plain">{researchRoles.map(role => <li key={role.title}><span className="cv-muted">{role.period}</span><strong>{role.title}</strong><span>{role.institution}</span></li>)}</ul></div>
              <div><h3>Teaching</h3><ul className="cv-plain"><li><span className="cv-muted">{teaching.period}</span><strong>{teaching.title}</strong><span>{teaching.institution}</span></li></ul><ul className="cv-bullets">{teaching.responsibilities.map(r => <li key={r}>{r}</li>)}</ul></div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="cv-contact">
        <div className="cv-container">
          <span className="cv-eyebrow">Have a game in mind?</span>
          <div className="cv-contact-main"><h2>Let's build something<br />playable<span>.</span></h2><a href={`mailto:${personalInfo.email}`} className="cv-contact-button" aria-label="Email Alejandro"><span aria-hidden>↗</span></a></div>
          <p>Open to gameplay programming, game design, and technical design roles.</p>
          <div className="cv-contact-links"><a href={`mailto:${personalInfo.email}`}>Email me ↗</a><a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={CV_URL} target="_blank" rel="noopener noreferrer">Download CV ↓</a><button type="button" onClick={() => window.print()}>Print / PDF</button></div>
          <div className="cv-colophon"><span>© {new Date().getFullYear()} {personalInfo.name}</span><Link to="/">Take the scenic route. Enter the maze ↗</Link></div>
        </div>
      </footer>
    </div>
  );
}
