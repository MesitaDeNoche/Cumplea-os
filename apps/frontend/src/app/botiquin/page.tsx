'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const laughItems = [
  'Dato curioso sobre nosotros: tú siempre tienes la razón... incluso cuando dices que no tienes hambre y luego te comes la mitad de mi comida. 😂',
  'Recordatorio oficial: si te ríes ahorita, ya gané el día. Y si no te ríes, igual te debo mil cosquillas cuando te vea. 🤭',
  '¿Sabes cuál es el colmo de alguien tan linda como tú? Que hasta cuando haces pucheros te ves adorable. 💜',
  'Si la vida te da limones... mejor vámonos por algo rico de comer y nos olvidamos de todo un ratito. 🍕✨',
];

const cheerItems = [
  'Eres más fuerte de lo que crees, más valiente de lo que sientes y muchísimo más amada de lo que imaginas. 💜',
  'No importa qué tan pesado haya sido el día, estoy aquí contigo. Nada puede contigo cuando respiras hondo y recuerdas quién eres. ✨',
  'Si hoy te sientes bajita de energía, recuerda que no tienes que poder con todo sola: aquí está mi mano siempre para ti. 🫂',
  'Un mal momento no borra lo increíble que eres. Estoy súper orgulloso de ti, hoy y siempre. 🤍',
];

type SupportMode = 'laugh' | 'cheer' | null;

export default function BotiquinPage() {
  const [sosSending, setSosSending] = useState(false);
  const [sosSent, setSosSent] = useState(false);
  const [sosError, setSosError] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const [supportMode, setSupportMode] = useState<SupportMode>(null);
  const [supportIdx, setSupportIdx] = useState(0);

  useEffect(() => {
    if (!sosSent) return;
    const timer = setTimeout(() => setSosSent(false), 6000);
    return () => clearTimeout(timer);
  }, [sosSent]);

  const handleSOS = async () => {
    if (sosSending || sosSent) return;
    setSosSending(true);
    setSosError(null);

    try {
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'Botón SOS del Botiquín',
          nota,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setSosError(data.error || 'No se pudo enviar la alerta. Intenta de nuevo.');
      } else {
        setSosSent(true);
        setNota('');
      }
    } catch {
      setSosError('No hay conexión en este momento. Intenta de nuevo en unos segundos.');
    } finally {
      setSosSending(false);
    }
  };

  const openSupport = (mode: 'laugh' | 'cheer') => {
    if (supportMode === mode) {
      setSupportIdx((prev) => prev + 1);
    } else {
      setSupportMode(mode);
      setSupportIdx(0);
    }
  };

  const currentList = supportMode === 'laugh' ? laughItems : cheerItems;
  const currentText = currentList[supportIdx % currentList.length];

  return (
    <ProtectedRoute>
      <Navigation />
      <div className="app-page">
        <div className="module-page">
          <Link href="/dashboard" className="module-page__back">← Volver al Dashboard</Link>
          <div className="module-page__header">
            <span className="module-page__icon">🩹</span>
            <h1 className="module-page__title">Botiquín de Emergencia</h1>
            <p className="module-page__desc">
              Para esos momentos en los que necesitas un abrazo virtual. Si presionas SOS, me llegará un aviso directo al celular.
            </p>
          </div>
          <div className="module-page__content">
            <section className="botiquin__panel" aria-label="Enviar aviso SOS">
            {/* Optional short note */}
            <div className="botiquin__note-wrap">
              <input
                type="text"
                className="botiquin__note-input"
                aria-label="Mensaje opcional para el aviso SOS"
                placeholder="Mensaje opcional (ej: tuve un día pesado, necesito un abrazo...)"
                value={nota}
                maxLength={200}
                onChange={(e) => setNota(e.target.value)}
                disabled={sosSending}
              />
            </div>

            {/* SOS Button */}
            <div className="botiquin__sos">
              <button
                className="botiquin__sos-btn"
                onClick={handleSOS}
                disabled={sosSending || sosSent}
              >
                {sosSending ? '⏳' : sosSent ? '💜' : 'SOS'}
              </button>
              <span className="botiquin__sos-label" role="status">
                {sosSending
                  ? 'Enviando aviso a mi celular...'
                  : sosSent
                    ? '¡Aviso enviado! Ya voy para ti 💜'
                    : 'Presiona si necesitas que esté ahí para ti'}
              </span>
              {sosError && <p className="botiquin__error" role="alert">{sosError}</p>}
            </div>

            </section>

            {/* Support buttons */}
            <div className="botiquin__support-grid">
              <button
                type="button"
                className={`botiquin__support-btn${supportMode === 'laugh' ? ' botiquin__support-btn--active' : ''}`}
                aria-pressed={supportMode === 'laugh'}
                onClick={() => openSupport('laugh')}
              >
                😂 Necesito Reírme
              </button>
              <button
                type="button"
                className={`botiquin__support-btn${supportMode === 'cheer' ? ' botiquin__support-btn--active' : ''}`}
                aria-pressed={supportMode === 'cheer'}
                onClick={() => openSupport('cheer')}
              >
                💜 Necesito Ánimo
              </button>
            </div>

            {supportMode && (
              <div className="botiquin__card">
                <h3 className="botiquin__card-title">
                  {supportMode === 'laugh' ? '😂 Para sacarte una sonrisa' : '💜 Un poquito de ánimo para ti'}
                </h3>
                <p key={`${supportMode}-${supportIdx}`} className="botiquin__card-text" role="status">{currentText}</p>
                <button
                  type="button"
                  className="mood-btn"
                  onClick={() => setSupportIdx((prev) => prev + 1)}
                >
                  ✨ Ver otro
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
