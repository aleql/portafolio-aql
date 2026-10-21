import { codeSamples } from '../data/portfolio';
import SectionHead from './common/SectionHead';

export default function CodeSamples() {
  return (
    <section id="code-samples" className="section">
      <SectionHead
        tag="03 / CODE REVIEW"
        title={<>SELECTED <span className="amberpart">CODE SAMPLES</span></>}
        subtitle="Review areas for gameplay internship applications"
      />
      <div className="skills-grid">
        {codeSamples.map((sample, i) => (
          <article key={i} className="panel-inset skill-card">
            <div className="skill-head">
              <span className="led teal blink" />
              <h3 className="skill-cat">{sample.title}</h3>
            </div>
            <p style={{ color: 'var(--amber)', fontSize: 12, lineHeight: 1.5, marginBottom: 8 }}>
              {sample.focus}
            </p>
            <p style={{ color: 'var(--bone)', fontSize: 13, lineHeight: 1.6, marginBottom: 12 }}>
              {sample.description}
            </p>
            <div style={{ marginBottom: 12 }}>
              {sample.technologies.map((tech, j) => (
                <span key={j} className="tech-pill">{tech}</span>
              ))}
            </div>
            <div className="label-strip">{sample.evidence}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
