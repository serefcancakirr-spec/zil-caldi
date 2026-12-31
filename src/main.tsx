import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-600.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CONFIGURED } from './firebase-config.ts';
import { startApp } from './install.tsx';
import { readPractice } from './last-game.ts';
import './style.css';

const Student = lazy(() => import('./student.tsx').then((m) => ({ default: m.Student })));
const Board = lazy(() => import('./board.tsx').then((m) => ({ default: m.Board })));
const Solo = lazy(() => import('./solo.tsx').then((m) => ({ default: m.Solo })));
const Help = lazy(() => import('./help.tsx').then((m) => ({ default: m.Help })));
const Teacher = lazy(() => import('./teacher.tsx').then((m) => ({ default: m.Teacher })));

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => setHash(location.hash);
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  if (!CONFIGURED)
    return (
      <main className="page narrow center">
        <h1>Zil Çaldı</h1>
        <p className="lead">Hazırlanıyor. Çok yakında burada!</p>
      </main>
    );
  const [, page = '', rest = ''] = hash.split('/');
  const code = rest.replace(/\D/g, '').slice(0, 6);
  return (
    <Suspense fallback={<main className="page narrow center">Yükleniyor…</main>}>
      {page === 'nasil' ? <Help /> : page === 'calis' ? <Solo key={hash} given={readPractice(hash)} /> : page === 'ogretmen' ? <Teacher /> : page === 'tahta' ? <Board key={code} code={code} /> : <Student code={page === 'oyna' ? code : ''} />}
    </Suspense>
  );
}

startApp();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
