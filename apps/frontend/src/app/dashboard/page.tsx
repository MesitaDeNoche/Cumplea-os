'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const modules = [
  {
    name: 'Bóveda de Recuerdos',
    path: '/boveda',
    icon: '📸',
    desc: 'Un cofre de fotos y momentos que guardaré para siempre.',
  },
  {
    name: 'Playlist Visual',
    path: '/playlist',
    icon: '🎵',
    desc: 'Las canciones que más me recuerdan a ti, cada una con un mensaje especial.',
  },
  {
    name: 'Escape Room',
    path: '/escape-room',
    icon: '🔐',
    desc: 'Un juego de preguntas sobre nosotros, para recordarnos un poco. ¿Podrás resolver todos?',
  },
  {
    name: 'Dashboard de Ánimo',
    path: '/dashboard-animo',
    icon: '💜',
    desc: 'Un espacio para saber cómo te sientes y darte lo que necesitas.',
  },
  {
    name: 'Botiquín de Emergencia',
    path: '/botiquin',
    icon: '🩹',
    desc: 'Para esos momentos difíciles. Aquí siempre hay algo para ti.',
  },
  {
    name: 'Prohibido',
    path: '/prohibido',
    icon: '🚫',
    desc: 'Una sorpresa especial que desbloqueas al completar el Escape Room.',
  },
];

const VISITED_KEY = 'visited_modules';

function getVisited(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(VISITED_KEY) || '[]');
    return Array.isArray(value) ? value.filter((path): path is string => typeof path === 'string') : [];
  } catch {
    return [];
  }
}

function markVisited(path: string) {
  const visited = getVisited();
  if (!visited.includes(path)) {
    visited.push(path);
    try { localStorage.setItem(VISITED_KEY, JSON.stringify(visited)); } catch { /* storage unavailable */ }
  }
}

export default function DashboardPage() {
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {
    setVisited(getVisited());
  }, []);

  const handleClick = (path: string) => {
    markVisited(path);
    setVisited(prev => prev.includes(path) ? prev : [...prev, path]);
  };

  return (
    <ProtectedRoute>
      <Navigation />
      <div className="app-page">
        <div className="dashboard">
          <header className="dashboard-hero">
            <div className="dashboard-hero__copy">
              <p className="dashboard__welcome">Bienvenida a tu espacio</p>
              <h1 className="dashboard__title">Carolina <span aria-hidden="true">💜</span></h1>
              <p className="dashboard__subtitle">Todo esto fue hecho pensando en ti.</p>
              <p className="dashboard-hero__message">Date tu tiempo, explora cada rincón y disfruta los pequeños detalles.</p>
              <Link href="/cumple" className="dashboard-hero__button" onClick={() => handleClick('/cumple')}>
                🎂 Tu sorpresa de cumpleaños <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="dashboard-hero__memories" aria-hidden="true">
              <span className="dashboard-hero__spark dashboard-hero__spark--one">✦</span>
              <span className="dashboard-hero__spark dashboard-hero__spark--two">♡</span>
              <div className="dashboard-hero__photo dashboard-hero__photo--back">
                <Image src="/images/foto19.jpg" alt="" fill sizes="220px" />
              </div>
              <div className="dashboard-hero__photo dashboard-hero__photo--front">
                <Image src="/images/foto13.jpg" alt="" fill sizes="240px" priority />
              </div>
              <span className="dashboard-hero__heart">💜</span>
            </div>
          </header>
          <section className="dashboard-explore" aria-labelledby="dashboard-explore-title">
            <h2 id="dashboard-explore-title">Pequeños rincones para ti</h2>
            <div className="dashboard__grid">
              {modules.map(mod => (
                <Link key={mod.path} href={mod.path} className="module-card" onClick={() => handleClick(mod.path)}>
                  <span className="module-card__icon" aria-hidden="true">{mod.icon}</span>
                  <div className="module-card__body">
                    <h3 className="module-card__name">{mod.name}</h3>
                    <p className="module-card__desc">{mod.desc}</p>
                  </div>
                  <span className="module-card__foot">
                    {visited.includes(mod.path) ? 'Volver a visitar' : 'Descubrir'}
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
          <footer className="dashboard-footer" aria-hidden="true">✦ &nbsp; 💜 &nbsp; ✦</footer>
        </div>
      </div>
    </ProtectedRoute>
  );
}
