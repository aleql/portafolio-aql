import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/** One lightweight preview shared by the entrance and the project overview. */
export default function GameplayPreview({ compact = false, motionOff }: { compact?: boolean; motionOff?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(() => {
    const saved = localStorage.getItem('mz-motion');
    return saved ? saved === 'off' : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => { if (motionOff !== undefined) setStill(motionOff); }, [motionOff]);
  useEffect(() => {
    const el = video.current;
    if (!el || still) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [still]);
  const base = `${import.meta.env.BASE_URL}projects/claws-cue-balls/clips/shot-sequence`;
  return (
    <figure className={`portfolio-preview${compact ? ' portfolio-preview-compact' : ''}`}>
      <video ref={video} src={still ? undefined : `${base}.mp4`} poster={`${base}.jpg`} muted loop playsInline preload="none" aria-label="Claws & Cue Balls gameplay: billiards, cards, and trick scoring" />
      <figcaption>
        <div><span>Featured gameplay</span><Link to="/game/claws-cue-balls">Claws &amp; Cue Balls ↗</Link></div>
        <button type="button" onClick={() => { if (!still) video.current?.pause(); setStill(!still); }} aria-pressed={!still}>{still ? 'Play preview' : 'Pause preview'}</button>
      </figcaption>
    </figure>
  );
}
