import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Project } from '../../data/portfolio';

interface CrtTvProps {
  projects: Project[];
  onChannelChange?: (project: Project) => void;
  autoAdvanceMs?: number;
}

export default function CrtTv({ projects, onChannelChange, autoAdvanceMs = 8000 }: CrtTvProps) {
  const navigate = useNavigate();
  const channels = projects.filter(p => !p.hidden);
  const [ch, setCh] = useState(0);
  const [tuning, setTuning] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [sysTime, setSysTime] = useState(new Date());
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const project = channels[ch];

  useEffect(() => {
    if (project && onChannelChange) onChannelChange(project);
  }, [ch, project, onChannelChange]);

  useEffect(() => {
    setVideoFailed(false);
    setTuning(true);
    const t = setTimeout(() => setTuning(false), 520);
    return () => clearTimeout(t);
  }, [ch]);

  useEffect(() => {
    if (autoAdvanceMs <= 0 || channels.length <= 1) return;
    const id = setInterval(() => {
      setCh(c => (c + 1) % channels.length);
    }, autoAdvanceMs);
    return () => clearInterval(id);
  }, [channels.length, autoAdvanceMs]);

  useEffect(() => {
    const id = setInterval(() => setSysTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const next = useCallback(() => setCh(c => (c + 1) % channels.length), [channels.length]);
  const prev = useCallback(() => setCh(c => (c - 1 + channels.length) % channels.length), [channels.length]);

  const openProject = () => {
    if (project) navigate(`/project/${project.slug}`);
  };

  const onScreenKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
  };

  if (!project) return null;

  const videoSrc = project.videoUrl || `/videos/${project.slug}.mp4`;
  const fallbackImg = project.images?.[0];
  const chLabel = String(ch + 1).padStart(2, '0');
  const timeLabel = sysTime.toTimeString().slice(0, 5);

  return (
    <div className="crt-tv">
      <div
        className={`crt-tv-screen ${tuning ? 'is-tuning' : ''}`}
        onClick={openProject}
        onKeyDown={onScreenKey}
        role="button"
        tabIndex={0}
        aria-label={`Open project ${project.title}`}
      >
        <div className="crt-tv-bg" />

        {!videoFailed ? (
          <video
            ref={videoRef}
            key={videoSrc}
            className="crt-tv-media"
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
          />
        ) : (
          fallbackImg && (
            <img
              key={fallbackImg}
              className="crt-tv-media crt-tv-media-img"
              src={fallbackImg}
              alt={project.title}
            />
          )
        )}

        <div className="crt-tv-vignette" />
        <div className="crt-tv-scanlines" />
        <div className="crt-tv-rgb" />
        <div className="crt-tv-glare" />
        {tuning && <div className="crt-tv-static" />}

        <div className="crt-tv-osd crt-tv-osd-top">
          <span className="crt-tv-ch">CH {chLabel}</span>
          <span className="crt-tv-rec">● REC</span>
        </div>
        <div className="crt-tv-osd crt-tv-osd-bottom">
          <span className="crt-tv-title">{project.title.toUpperCase()}</span>
          <span className="crt-tv-time">{timeLabel}</span>
        </div>
      </div>

      <div className="crt-tv-controls" onClick={e => e.stopPropagation()}>
        <button className="tv-knob" onClick={prev} aria-label="Previous channel" title="Previous channel">
          <span className="tv-knob-glyph">◄</span>
          <span className="tv-knob-text">CH−</span>
        </button>

        <div className="tv-brand">
          <span className="tv-brand-name">AQL-7</span>
          <div className="tv-brand-leds">
            <span className="tv-power-led" />
            <span className="tv-label-mini">POWER</span>
            <span className="tv-power-led teal" />
            <span className="tv-label-mini">TUNED</span>
          </div>
        </div>

        <button className="tv-knob" onClick={next} aria-label="Next channel" title="Next channel">
          <span className="tv-knob-text">CH+</span>
          <span className="tv-knob-glyph">►</span>
        </button>
      </div>
    </div>
  );
}
