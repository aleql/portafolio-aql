import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';

// Split per page so the CV and game pages don't download three.js.
const MazePage = lazy(() => import('./pages/MazePage'));
const CvPage = lazy(() => import('./pages/CvPage'));
const GamePage = lazy(() => import('./pages/GamePage'));

// Old links (#/project/<slug>) from the previous site.
function LegacyProjectRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/game/${slug}`} replace />;
}

function App() {
  return (
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<MazePage />} />
          <Route path="/cv" element={<CvPage />} />
          <Route path="/game/:slug" element={<GamePage />} />
          <Route path="/project/:slug" element={<LegacyProjectRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}

export default App;
