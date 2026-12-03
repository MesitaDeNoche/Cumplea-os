'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const ESCAPE_ROOM_KEY = 'escape_room_completed';
const PROHIBIDO_UNLOCK_KEY = 'prohibido_unlocked';
const SECRET_KEY = '07122022';

export default function ProhibidoPage() {
  const [checking, setChecking] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    try {
      const doneEscape = localStorage.getItem(ESCAPE_ROOM_KEY) === 'true';
      const manualUnlock = localStorage.getItem(PROHIBIDO_UNLOCK_KEY) === 'true';
      if (doneEscape || manualUnlock) {
        setUnlocked(true);
      }
    } catch {
      // ignore storage errors
    } finally {
      setChecking(false);
    }
  }, []);

  const handleUnlockWithKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyInput.trim() === SECRET_KEY) {
      try {
        localStorage.setItem(PROHIBIDO_UNLOCK_KEY, 'true');
      } catch {
        // ignore storage errors
      }
      setKeyError('');
      setUnlocked(true);
    } else {
      setKeyError('Clave incorrecta. Completa el Escape Room para obtenerla 🔐');
    }
  };

  if (checking) {
    return (
      <ProtectedRoute>
        <div className="app-loading">
          <div className="app-loading__spinner" />
          <p>Verificando acceso...</p>
        </div>
      </ProtectedRoute>
    );
  }

  if (!unlocked) {
    return (
      <ProtectedRoute>
        <Navigation />
        <div className="app-page">
          <div className="module-page">
            <Link href="/dashboard" className="module-page__back">
              ← Volver al Dashboard
            </Link>

            <div className="module-page__header">
              <span className="module-page__icon">🔒</span>
              <h1 className="module-page__title">Zona Prohibida</h1>
              <p className="module-page__desc">
                Este lugar guarda algo muy especial y está protegido bajo llave.
              </p>
            </div>

            <div className="module-page__content">
              <div
                style={{
                  background: 'rgba(46, 16, 101, 0.58)',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                  borderRadius: '24px',
                  padding: '2.5rem 2rem',
                  textAlign: 'center',
                  backdropFilter: 'blur(18px)',
                  boxShadow: '0 16px 48px rgba(35, 10, 75, 0.35)',
                }}
              >
                <div style={{ fontSize: '3.2rem', marginBottom: '1rem' }}>🔐</div>
                <h2
                  style={{
                    fontFamily: 'var(--app-font-serif)',
                    fontSize: '1.5rem',
                    color: '#ffffff',
                    marginBottom: '0.75rem',
                  }}
                >
                  Completa el Escape Room para entrar
                </h2>
                <p
                  style={{
                    color: '#f3e8ff',
                    fontSize: '0.96rem',
                    lineHeight: 1.75,
                    maxWidth: '480px',
                    margin: '0 auto 1.75rem',
                  }}
                >
                  Resuelve todas las salas del Escape Room sobre nuestra historia para desbloquear esta sección automáticamente u obtener la clave secreta.
                </p>

                <Link
                  href="/escape-room"
                  className="mood-btn mood-btn--primary"
                  style={{ padding: '0.85rem 1.8rem', fontSize: '0.98rem' }}
                >
                  🔐 Ir al Escape Room
                </Link>

                <div
                  style={{
                    marginTop: '2.25rem',
                    paddingTop: '1.75rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.18)',
                  }}
                >
                  <p
                    style={{
                      color: '#e9d5ff',
                      fontSize: '0.86rem',
                      marginBottom: '0.85rem',
                    }}
                  >
                    ¿Ya completaste el Escape Room en otro dispositivo? Ingresa tu clave:
                  </p>

                  <form
                    onSubmit={handleUnlockWithKey}
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '0.6rem',
                      flexWrap: 'wrap',
                      maxWidth: '380px',
                      margin: '0 auto',
                    }}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      placeholder="Clave de 8 dígitos"
                      value={keyInput}
                      onChange={(e) => {
                        setKeyInput(e.target.value);
                        setKeyError('');
                      }}
                      className="botiquin__note-input"
                      style={{
                        flex: 1,
                        minWidth: '170px',
                        textAlign: 'center',
                        letterSpacing: '0.18em',
                      }}
                    />
                    <button type="submit" className="mood-btn">
                      🔓 Desbloquear
                    </button>
                  </form>

                  {keyError && (
                    <p
                      style={{
                        color: '#fecaca',
                        fontSize: '0.86rem',
                        marginTop: '0.75rem',
                      }}
                    >
                      {keyError}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Navigation />
      <div className="app-page">
        <div className="module-page">
          <Link href="/dashboard" className="module-page__back">
            ← Volver al Dashboard
          </Link>

          <div
            className="module-page__content"
            style={{
              maxWidth: '960px',
              paddingTop: '1.5rem',
              paddingBottom: '3.5rem',
            }}
          >
            {/* Header con corazón café */}
            <div
              style={{
                textAlign: 'center',
                marginBottom: '2.75rem',
                animation: 'fadeInUp 0.9s ease both',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '96px',
                  height: '96px',
                  borderRadius: '50%',
                  background: 'rgba(46, 16, 101, 0.45)',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                  boxShadow: '0 10px 30px rgba(46, 16, 101, 0.35)',
                  fontSize: '3.4rem',
                  marginBottom: '1.5rem',
                  backdropFilter: 'blur(12px)',
                }}
              >
                🤎
              </div>

              <p
                style={{
                  fontSize: '0.78rem',
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  color: '#f3e8ff',
                  marginBottom: '0.85rem',
                }}
              >
                Zona desbloqueada
              </p>

              <h1
                style={{
                  fontFamily: 'var(--app-font-serif)',
                  fontSize: 'clamp(1.9rem, 4.5vw, 3rem)',
                  color: '#ffffff',
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                  textShadow: '0 4px 20px rgba(46, 16, 101, 0.45)',
                  lineHeight: 1.35,
                  marginBottom: '0.25rem',
                }}
              >
                Estuve cerca de tener
              </h1>
              <h2
                style={{
                  fontFamily: 'var(--app-font-serif)',
                  fontSize: 'clamp(1.9rem, 4.5vw, 3rem)',
                  color: '#f3e8ff',
                  fontWeight: 400,
                  fontStyle: 'italic',
                  letterSpacing: '0.02em',
                  textShadow: '0 4px 20px rgba(46, 16, 101, 0.45)',
                  lineHeight: 1.35,
                }}
              >
                el amor de mi vida...
              </h2>
            </div>

            {/* Tarjeta principal de video */}
            <div
              style={{
                background: 'rgba(46, 16, 101, 0.56)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                borderRadius: '24px',
                padding: '1.75rem',
                backdropFilter: 'blur(18px)',
                boxShadow: '0 18px 50px rgba(35, 10, 75, 0.35)',
                marginBottom: '2.25rem',
                animation: 'fadeInUp 1s ease 0.15s both',
              }}
            >
              {videoUrl ? (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '16/9',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    background: '#1a0738',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    marginBottom: '1.25rem',
                  }}
                >
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  >
                    Tu navegador no soporta la reproducción de videos.
                  </video>
                </div>
              ) : (
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '16/9',
                    borderRadius: '16px',
                    border: '1.5px dashed rgba(255, 255, 255, 0.3)',
                    background: 'rgba(255, 255, 255, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1.25rem',
                    padding: '2rem',
                    textAlign: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '3.5rem', marginBottom: '0.85rem' }}>🎬</div>
                    <p
                      style={{
                        color: '#ffffff',
                        fontFamily: 'var(--app-font-serif)',
                        fontSize: '1.2rem',
                        marginBottom: '0.45rem',
                      }}
                    >
                      Un espacio para los recuerdos que no fueron
                    </p>
                    <p
                      style={{
                        color: '#e9d5ff',
                        fontSize: '0.9rem',
                        fontStyle: 'italic',
                      }}
                    >
                      Ingresa la URL del video abajo para reproducirlo aquí
                    </p>
                  </div>
                </div>
              )}

              {/* Input para URL del video */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="URL del video (MP4, WebM, MOV...)"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="botiquin__note-input"
                  style={{ flex: 1, minWidth: '220px' }}
                />
                {videoUrl && (
                  <button
                    type="button"
                    onClick={() => setVideoUrl('')}
                    className="mood-btn"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            </div>

            {/* Nota poética final */}
            <div
              style={{
                textAlign: 'center',
                animation: 'fadeInUp 1.1s ease 0.3s both',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  padding: '1.25rem 2.25rem',
                  background: 'rgba(46, 16, 101, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  borderRadius: '18px',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <p
                  style={{
                    color: '#f3e8ff',
                    fontFamily: 'var(--app-font-serif)',
                    fontSize: '1rem',
                    fontStyle: 'italic',
                    lineHeight: 1.75,
                  }}
                >
                  Los sueños que casi se hicieron realidad
                  <br />
                  permanecen en el silencio de lo que pudo ser
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
