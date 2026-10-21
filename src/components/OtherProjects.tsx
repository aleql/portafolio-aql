import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projects, type Project } from '../data/portfolio';
import SectionHead from './common/SectionHead';
import Rivet from './hero/Rivet';
import BriefingModal from './BriefingModal';

function useIsDesktop() {
  const [desktop, setDesktop] = useState(
    typeof window === 'undefined' ? true : window.innerWidth >= 900
  );

  useEffect(() => {
    const onResize = () => setDesktop(window.innerWidth >= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return desktop;
}

export default function OtherProjects() {
  const otherProjects = projects.filter(p => !p.featured && !p.hidden);
  const isDesktop = useIsDesktop();
  const navigate = useNavigate();
  const [active, setActive] = useState<Project | null>(null);

  const openProject = (project: Project) => {
    if (isDesktop) {
      setActive(project);
      return;
    }

    navigate(`/project/${project.slug}`);
  };

  if (otherProjects.length === 0) return null;

  return (
    <section id="other-projects" className="section">
      <SectionHead
        tag="04 / AUXILIARY DOSSIERS"
        title={<>OTHER <span className="amberpart">PROJECTS</span></>}
        subtitle="Additional technical work not listed in the main project grid"
      />

      <div className="other-projects-grid">
        {otherProjects.map(project => (
          <article key={project.slug} className="metal-card compact-project-card">
            <Rivet pos={{ top: 8, left: 8 }} className="sm" />
            <Rivet pos={{ top: 8, right: 8 }} className="sm" />
            <div
              className="photo"
              style={{
                backgroundImage: project.images?.[0]
                  ? `url(${project.images[0]})`
                  : undefined,
              }}
            >
              {!project.images?.[0] && <div className="photo-placeholder mono">NO IMAGE</div>}
              <span className="proj-tag stamp">
                {(project.technologies?.slice(0, 2).join(' / ') ?? '').toUpperCase()}
              </span>
              {project.duration && (
                <div style={{ position: 'absolute', bottom: 10, right: 12, zIndex: 2 }}>
                  <span className="label-strip">{project.duration}</span>
                </div>
              )}
            </div>

            <div className="body">
              <h3 className="proj-title">{project.title}</h3>
              <div className="proj-sub">{project.subtitle}</div>
              <p className="proj-desc">{project.description}</p>
              <div>
                {project.technologies.slice(0, 5).map(tech => (
                  <span key={tech} className="tech-pill">{tech}</span>
                ))}
              </div>
              <div className="proj-actions">
                {project.liveUrl && (
                  <a className="btn-sm primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    Live â†—
                  </a>
                )}
                <button type="button" className="btn-sm" onClick={() => openProject(project)}>
                  Details
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <BriefingModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}
