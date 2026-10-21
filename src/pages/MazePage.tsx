import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import MazeScene, { type Progress } from '../maze/MazeScene';
import MazeOverlays from '../maze/MazeOverlays';
import { buildMaze, restingPoint, type Stop } from '../maze/route';
import { useClayBody } from '../components/clay/useClayBody';
import '../styles/maze.css';

// Scroll distance (px) for one step of the route.
const unitPx = () => Math.min(360, Math.max(220, window.innerHeight * 0.35));

// Render well below screen resolution and upscale with nearest-neighbour:
// chunky pixels make the posterized clay read like the game.
const RENDER_LINES = 420;
const renderDpr = () => Math.min(1, RENDER_LINES / window.innerHeight);

// Motion preference: an explicit choice wins, otherwise follow the OS setting.
const MOTION_KEY = 'mz-motion';
const POSITION_KEY = 'mz-position';
function initialStill() {
  const saved = localStorage.getItem(MOTION_KEY);
  if (saved) return saved === 'off';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function MazePage() {
  const maze = useMemo(() => buildMaze(), []);
  const progress = useRef<Progress>({ target: 0, current: 0 });
  const [s, setS] = useState(0);
  const [unit, setUnit] = useState(unitPx);
  const [dpr, setDpr] = useState(renderDpr);
  const [still, setStill] = useState(initialStill);
  const stillRef = useRef(still);
  stillRef.current = still;
  useClayBody();

  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      progress.current.target = window.scrollY / unitPx();
      sessionStorage.setItem(POSITION_KEY, String(progress.current.target));
    };
    const onResize = () => { setUnit(unitPx()); setDpr(renderDpr()); onScroll(); };
    // Deep links (#/?room=enc-claws) drop the visitor into a room; otherwise
    // coming back from the CV or a game page resumes where they left the maze.
    const room = new URLSearchParams(location.search).get('room');
    const stop = maze.stops.find(st => st.id === room);
    const saved = Number(sessionStorage.getItem(POSITION_KEY) ?? 0);
    window.scrollTo({ top: (stop ? restingPoint(stop) : saved) * unitPx() });
    onScroll();
    progress.current.current = progress.current.target;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const jump = useCallback((stop: Stop) => {
    window.scrollTo({ top: restingPoint(stop) * unitPx(), behavior: stillRef.current ? 'auto' : 'smooth' });
  }, []);

  const toggleMotion = useCallback(() => {
    setStill(v => {
      localStorage.setItem(MOTION_KEY, v ? 'on' : 'off');
      return !v;
    });
  }, []);

  return (
    <div className={`mz-root${still ? ' mz-still' : ''}`}>
      <a className="mz-skip mz-plate" href="#/cv">Skip the maze</a>
      <div className="mz-canvas" aria-hidden>
        <Canvas
          dpr={dpr}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ fov: 72, near: 0.05, far: 30, position: [0, 0.5, 0.3] }}
        >
          <MazeScene maze={maze} progress={progress} still={stillRef} onProgress={setS} />
        </Canvas>
      </div>
      <main>
        <MazeOverlays maze={maze} s={s} still={still} onJump={jump} onToggleMotion={toggleMotion} />
      </main>
      <div style={{ height: maze.total * unit + window.innerHeight }} aria-hidden />
    </div>
  );
}
