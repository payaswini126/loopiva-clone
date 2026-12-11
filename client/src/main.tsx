import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { StartPage } from './pages/Start';
import { LearnPage, LessonPage } from './pages/Learn';
import { StitchesPage } from './pages/Stitches';
import { FixPage } from './pages/Fix';
import { PatternPage, PatternsPage } from './pages/Patterns';
import { CounterPage } from './pages/Counter';
import { NotFound } from './pages/NotFound';
import { Nav } from './components/Nav';
import { useLenis } from './motion';
import './base.css';
import './styles.css';

const TITLE = 'Hooklet: Learn Crochet in 7 Days (Loopiva Clone)';
function ScrollManager() {
  useLenis();
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); if (pathname === '/') document.title = TITLE; }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollManager />
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/start" element={<StartPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/learn/:id" element={<LessonPage />} />
        <Route path="/stitches" element={<StitchesPage />} />
        <Route path="/fix" element={<FixPage />} />
        <Route path="/patterns" element={<PatternsPage />} />
        <Route path="/patterns/:slug" element={<PatternPage />} />
        <Route path="/counter" element={<CounterPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
