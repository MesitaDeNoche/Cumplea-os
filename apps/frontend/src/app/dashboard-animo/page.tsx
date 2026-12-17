'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface MoodLevel {
  emoji: string;
  label: string;
  subtitle: string;
  color: string;
  messages: string[];
  needsBotiquin?: boolean;
}

const MOOD_HISTORY_KEY = 'animo_history';

const moodLevels: MoodLevel[] = [
  {
    emoji: '😢',
    label: 'Muy mal',
    subtitle: 'Hoy pesa mucho, y está bien no estar bien',
    color: '#f87171',
    needsBotiquin: true,
    messages: [
      'No tienes que cargar con todo tú sola. Si el día está muy pesado, aquí estoy para abrazarte hasta que pase la tormenta. 💜',
      'Respira despacito. Incluso en tus días más grises, sigues siendo mi persona favorita en el mundo entero.',
      'Está bien llorar y soltar lo que duele. Cuando estés lista, recuerda que nunca estás sola: siempre me tienes a mí.',
      'Hoy no te exijas ser fuerte todo el tiempo. Descansa, apóyate en mí y deja que te cuide un poquito.',
    ],
  },
  {
    emoji: '😟',
    label: 'Mal',
    subtitle: 'Un día bajito, pero pasará poquito a poco',
    color: '#fb923c',
    needsBotiquin: true,
    messages: [
      'Sé que hoy no ha sido tu mejor día, pero quiero recordarte lo orgulloso que estoy de ti y de todo lo que logras.',
      'A veces el ánimo baja sin pedir permiso. Date permiso de ir más despacio hoy, yo te acompaño en cada paso. 🤍',
      'Si pudiera, iría ahora mismo a darte un abrazo largo de esos que reinician el corazón.',
      'Mañana será un nuevo comienzo, y hoy ya hiciste suficiente simplemente estando aquí.',
    ],
  },
  {
    emoji: '😐',
    label: 'Regular',
    subtitle: 'Un día tranquilo, ni muy arriba ni muy abajo',
    color: '#facc15',
    messages: [
      'En los días normales también me encanta recordarte lo mucho que te amo y lo especial que eres para mí. ✨',
      'Un día regular puede cambiar con un detallito bonito: tómate algo rico, escucha tu canción favorita y sonríe un poquito.',
      'Aunque hoy se sienta en piloto automático, piensa que cada día juntos suma a nuestra historia más bonita.',
      'Te mando un mensajito sorpresa desde aquí: eres increíble, incluso en tus días tranquilos. 💜',
    ],
  },
  {
    emoji: '🙂',
    label: 'Bien',
    subtitle: 'Con bonita energía y calma en el corazón',
    color: '#a3e635',
    messages: [
      'Qué alegría saber que te sientes bien hoy. Me encanta verte tranquila, sonriendo y brillando a tu manera. 🌸',
      'Guarda esta sensación bonita de hoy; te mereces todos los días lindos que la vida te pueda regalar.',
      'Cuando tú estás bien, todo a mi alrededor también se siente más bonito. ¡Sigue disfrutando tu día!',
      'Ojalá este buen ánimo te acompañe todo el día y te regale muchos momentos para sonreír. 💫',
    ],
  },
  {
    emoji: '😊',
    label: 'Muy bien',
    subtitle: 'Radiante, feliz y brillando muchísimo',
    color: '#4ade80',
    messages: [
      '¡Amo verte así de feliz! Tu sonrisa es literalmente mi lugar favorito en todo el universo. 💜✨',
      'Hoy estás brillando increíble. Disfruta cada segundo de esta alegría tan bonita que te mereces muchísimo.',
      'Verte contenta me llena el corazón de paz. ¡Que nada ni nadie te apague esa energía tan hermosa!',
      'Celebremos este día tan bonito: eres luz, eres magia y haces mi vida infinitamente mejor. 🎉🤍',
    ],
  },
];

interface MoodEntry {
  emoji: string;
  label: string;
  time: string;
}

export default function DashboardAnimoPage() {
  const [mood, setMood] = useState(2);
  const [messageIndex, setMessageIndex] = useState(0);
  const [hugSent, setHugSent] = useState(false);
  const [hugSequence, setHugSequence] = useState(0);
  const [history, setHistory] = useState<MoodEntry[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOOD_HISTORY_KEY);
      if (saved) {
        const entries: unknown = JSON.parse(saved);
        if (Array.isArray(entries)) setHistory(entries.filter((item): item is MoodEntry => !!item && typeof item.emoji === 'string' && typeof item.label === 'string' && typeof item.time === 'string').slice(0, 6));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentMood = moodLevels[mood];
  const currentMessage = currentMood.messages[messageIndex % currentMood.messages.length];

  const handleSelectMood = (newMood: number) => {
    setMood(newMood);
    setMessageIndex(0);
  };

  const handleNextMessage = () => {
    setMessageIndex((prev) => (prev + 1) % currentMood.messages.length);
  };

  useEffect(() => {
    if (!hugSequence) return;
    const timer = setTimeout(() => setHugSent(false), 3500);
    return () => clearTimeout(timer);
  }, [hugSequence]);

  const handleSaveAndHug = () => {
    setHugSent(true);
    setHugSequence(n => n + 1);

    const now = new Date();
    const time = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    const entry: MoodEntry = {
      emoji: currentMood.emoji,
      label: currentMood.label,
      time,
    };

    const updated = [entry, ...history].slice(0, 6);
    setHistory(updated);
    try {
      localStorage.setItem(MOOD_HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const sliderProgress = (mood / (moodLevels.length - 1)) * 100;

  return (
    <ProtectedRoute>
      <Navigation />
      <div className="app-page">
        <div className="module-page">
          <Link href="/dashboard" className="module-page__back">← Volver al Dashboard</Link>

          <div className="module-page__header">
            <span className="module-page__icon">💜</span>
            <h1 className="module-page__title">Dashboard de Ánimo</h1>
            <p className="module-page__desc">
              Un espacio seguro para expresar cómo te sientes. Mueve la barra y lee un mensajito hecho para ti.
            </p>
          </div>

          <div className="module-page__content">
            {/* Mood Interactive Card */}
            <div className="mood-card">
              <p className="mood-prompt">¿Cómo se siente tu corazón hoy?</p>

              <div key={mood} className="mood-hero-emoji">
                {currentMood.emoji}
              </div>

              <h2 className="mood-label">{currentMood.label}</h2>
              <p className="mood-subtitle">{currentMood.subtitle}</p>

              {/* Slider Bar */}
              <div className="mood-slider-wrap">
                <input
                  type="range"
                  min={0}
                  max={moodLevels.length - 1}
                  step={1}
                  value={mood}
                  onChange={(e) => handleSelectMood(Number(e.target.value))}
                  className="mood-slider"
                  aria-label="Nivel de estado de ánimo"
                  style={{
                    background: `linear-gradient(to right, ${currentMood.color} 0%, ${currentMood.color} ${sliderProgress}%, rgba(255,255,255,0.22) ${sliderProgress}%, rgba(255,255,255,0.22) 100%)`,
                  }}
                />

                <div className="mood-emojis-row">
                  {moodLevels.map((level, i) => (
                    <button
                      key={level.label}
                      type="button"
                      onClick={() => handleSelectMood(i)}
                      aria-pressed={mood === i}
                      className={`mood-emoji-btn${mood === i ? ' mood-emoji-btn--active' : ''}`}
                    >
                      <span className="mood-emoji-btn__icon">{level.emoji}</span>
                      <span className="mood-emoji-btn__text">{level.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Personalized Message Box */}
              <div className="mood-message-box">
                <span className="mood-message-box__tag">Mensaje para ti</span>
                <p key={`${mood}-${messageIndex}`} role="status" className="mood-message-box__text">“{currentMessage}”</p>

                <div className="mood-actions">
                  <button
                    type="button"
                    className="mood-btn"
                    onClick={handleNextMessage}
                  >
                    ✨ Otro mensaje
                  </button>

                  <button
                    type="button"
                    className="mood-btn mood-btn--primary"
                    onClick={handleSaveAndHug}
                  >
                    🫂 Guardar ánimo y recibir abrazo
                  </button>

                  {currentMood.needsBotiquin && (
                    <Link href="/botiquin" className="mood-btn">
                      🩹 Ir al Botiquín
                    </Link>
                  )}
                </div>

                {hugSent && (
                  <div className="mood-hug-toast" role="status">
                    💜 Guardado con cariño. ¡Te mando un abrazo gigante hasta donde estés!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Mood History */}
            {history.length > 0 && (
              <div className="mood-history">
                <h3 className="mood-history__title">Tus últimos registros</h3>
                <div className="mood-history__list">
                  {history.map((item, idx) => (
                    <span key={`${item.time}-${idx}`} className="mood-history__chip">
                      <span>{item.emoji}</span>
                      <span>{item.label}</span>
                      <span>· {item.time}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
      {hugSent && <div key={hugSequence} className="mood-burst" aria-hidden="true">
        {['💜', '✨', '🤍', '💜', '🫂', '✨', '💜', '🤍'].map((symbol, i) => <span key={i} style={{ left: `${6 + i * 12}%`, animationDelay: `${(i % 3) * .13}s` }}>{symbol}</span>)}
      </div>}
    </ProtectedRoute>
  );
}
