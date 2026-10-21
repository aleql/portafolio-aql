import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import MazeScene, { type Progress } from '../maze/MazeScene';
import MazeOverlays from '../maze/MazeOverlays';
import { buildMaze, type Stop } from '../maze/route';
import '../styles/maze.css';

// Scroll distance (px) for one step of the route.
const unitPx = () => Math.min(360, Math.max(220, window.innerHeight * 0.35));

// Render well below screen resolution and upscale with nearest-neighbour:
// chunky pixels make the posterized clay read like the game.
const RENDER_LINES = 420;
const renderDpr = () => Math.min(1, RENDER_LINES / window.innerHeight);

export default function MazePage() {
  const maze = useMemo(() => buildMaze(), []);
  const progress = useRef<Progress>({ target: 0, current: 0 });
  const [s, setS] = useState(0);
  const [unit, setUnit] = useState(unitPx);
  const [dpr, setDpr] = useState(renderDpr);

  const location = useLocation();

  useEffect(() => {
    document.body.classList.add('mz-body');
    const onScroll = () => { progress.current.target = window.scrollY / unitPx(); };
    const onResize = () => { setUnit(unitPx()); setDpr(renderDpr()); onScroll(); };
    // Deep links: #/?room=enc-claws drops the visitor straight into a room.
    const room = new URLSearchParams(location.search).get('room');
    const stop = maze.stops.find(st => st.id === room);
    if (stop) window.scrollTo({ top: (stop.start + 0.6) * unitPx() });
    onScroll();
    progress.current.current = progress.current.target;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      document.body.classList.remove('mz-body');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const jump = useCallback((stop: Stop) => {
    window.scrollTo({ top: (stop.start + 0.6) * unitPx(), behavior: 'smooth' });
  }, []);

  return (
    <div className="mz-root">
      <a className="mz-skip" href="#/classic">Skip the maze</a>
      <div className="mz-canvas">
        <Canvas
          dpr={dpr}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ fov: 72, near: 0.05, far: 30, position: [0, 0.5, 0.3] }}
        >
          <MazeScene maze={maze} progress={progress} onProgress={setS} />
        </Canvas>
      </div>
      <MazeOverlays maze={maze} s={s} onJump={jump} />
      <div style={{ height: maze.total * unit + window.innerHeight }} aria-hidden />
    </div>
  );
}
