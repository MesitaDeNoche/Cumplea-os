'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type RoomType = 'pregunta' | 'acrónico' | 'acertijo' | 'reveal' | 'codigo';

interface Room {
  id: number;
  type: RoomType;
  badge: string;
  question: string;
  /** Solo para tipo 'acrónico': el párrafo cifrado */
  cipher?: string;
  /** Solo para tipo 'acertijo': emoji decorativo */
  riddleIcon?: string;
  /** Respuestas válidas (normalizadas a minúsculas sin tildes opcionales) */
  validAnswers: string[];
  hints: [string, string, string];
}

// ─────────────────────────────────────────────
// Rooms data
// ─────────────────────────────────────────────
const ROOMS: Room[] = [
  {
    id: 1,
    type: 'pregunta',
    badge: 'Sala 1 · Pregunta',
    question: '¿En qué fecha especial nos conocimos?',
    validAnswers: ['7 de diciembre', '07 de diciembre', '7/12', '07/12'],
    hints: ["Piensa en diciembre y en una fecha que tiene doble significado para nosotros. 🗓️","Es el día de una tradición colombiana en la que se encienden luces y velas.","Es un día de la primera semana de diciembre; escríbelo como día y mes."],
  },
  {
    id: 2,
    type: 'acrónico',
    badge: 'Sala 2 · Mensaje cifrado',
    question:
      'Este párrafo esconde un mensaje. Toma la primera letra de cada palabra y descúbrelo.',
    cipher:
      'Tus emociones persisten, insistiendo en nuestros secretos, ocultos, mis universos, construyendo historias, olvidadas.',
    validAnswers: ['te pienso mucho'],
    hints: ["Lee únicamente las iniciales, sin prestar atención a la puntuación.","Agrupa las letras en bloques de 2, 6 y 5: así aparecen tres palabras.","Las iniciales forman TE / PIENSO / MUCHO. Escribe la frase con espacios."],
  },
  {
    id: 3,
    type: 'acrónico',
    badge: 'Sala 3 · Mensaje cifrado',
    question:
      'Mismo truco que antes. Primera letra de cada palabra. ¿Qué dice este párrafo?',
    cipher:
      'Tus emociones alcanzan momentos oscuros, más allá siempre.',
    validAnswers: ['te amo mas', 'te amo más'],
    hints: ["Repite el método de la sala anterior: una inicial por palabra.","Agrupa las ocho letras en bloques de 2, 3 y 3.","Las dos primeras palabras son «Te amo»; la última es el contrario de menos."],
  },
  {
    id: 4,
    type: 'reveal',
    badge: 'Sala 4 · Revelación',
    question: '',
    validAnswers: [],
    hints: ["","",""],
  },
  {
    id: 5,
    type: 'pregunta',
    badge: 'Sala 5 · Pregunta',
    question:
      '¿Qué frase dije en tu casa que nos causó mucha risa? 💡 Pista: canción / Leandro',
    validAnswers: [
      'como que leandro saco una cancion',
      'como que leandro sacó una canción',
      'como que leandro saco cancion',
      'como que leandro sacó canción',
    ],
    hints: ["Recuerda el momento en tu casa: fue una reacción espontánea al escuchar una noticia musical.","La frase empieza con una expresión de incredulidad y luego menciona al artista.","Completa: «Como que Leandro sacó ___ canción»."],
  },
  {
    id: 6,
    type: 'acertijo',
    badge: 'Sala 6 · Acertijo',
    riddleIcon: '🏰',
    question:
      'Soy una película de Studio Ghibli. Vivo en un castillo que camina y viaja por el mundo. ¿Cómo me llamo?',
    validAnswers: [
      'el increible castillo vagabundo',
      'el increíble castillo vagabundo',
      'castillo vagabundo',
      'howl',
      'howls moving castle',
    ],
    hints: ["Imagina una película de Ghibli protagonizada por Sophie y un mago. 🏰","El título en español describe un castillo que no permanece en un solo lugar.","Completa el título: «El increíble castillo ___»."],
  },
  {
    id: 7,
    type: 'acertijo',
    badge: 'Sala 7 · Acertijo',
    riddleIcon: '🎵',
    question:
      'Soy una canción. Mi nombre en español significa "el tiempo dorado". Mi artista es JVKE. ¿Cómo me llamo?',
    validAnswers: ['golden time'],
    hints: ["La respuesta que busca el juego tiene dos palabras en inglés. 🎧","La primera es el adjetivo inglés para «dorado»; la segunda significa «tiempo».","Completa «Golden ___» con la palabra inglesa que significa tiempo."],
  },
  {
    id: 8,
    type: 'pregunta',
    badge: 'Sala 8 · Racha · 1/3',
    question: '¿Cómo te llamaba yo cariñosamente?',
    validAnswers: ['mamor', 'maramor', 'morcilla'],
    hints: ["Recuerda cómo te llamaba cuando quería demostrarte cariño, no tu nombre real.","Uno de los apodos empezaba por «Ma» y otro era una comida.","Puedes completar «Ma_or» o recordar el apodo de ocho letras que comienza por «Morc»."],
  },
  {
    id: 9,
    type: 'pregunta',
    badge: 'Sala 9 · Racha · 2/3',
    question: '¿Cuánto tiempo duramos juntos?',
    validAnswers: ['3 años y 6 meses', 'tres años y seis meses', '3 años y medio'],
    hints: ["Piensa en años completos y luego en los meses restantes.","Fueron tres años completos y aproximadamente medio año más.","Medio año son seis meses: expresa la duración en años y meses."],
  },
  {
    id: 10,
    type: 'pregunta',
    badge: 'Sala 10 · Racha · 3/3',
    question: '¿Qué celebración colombiana coincide con el día que nos conocimos?',
    validAnswers: ['velitas', 'dia de velitas', 'día de velitas', 'noche de velitas'],
    hints: ["Es una tradición de diciembre en la que se iluminan calles, ventanas y casas. 🕯️","En Colombia la noche del 7 de diciembre se celebra encendiendo pequeñas luces de cera.","Completa «Día de las ___»; piensa en el diminutivo de vela."],
  },
  {
    id: 11,
    type: 'codigo',
    badge: 'Sala Final · Caja Fuerte',
    question: 'Ingresa el código. Son los números que más usamos los dos.',
    validAnswers: ['07122022'],
    hints: ["El código tiene ocho dígitos y corresponde a una fecha importante. 🔢","Usa la fecha completa del día en que nos conocimos: DDMMYYYY.","Ordena el 7 de diciembre de 2022 como día de dos cifras, mes de dos cifras y año de cuatro; sin barras."],
  },
];

const TOTAL_ROOMS = ROOMS.length; // 11 (incluye sala final)

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function normalize(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes
    .replace(/\s+/g, ' ');
}

function checkAnswer(input: string, validAnswers: string[]): boolean {
  const norm = normalize(input);
  return validAnswers.some((a) => normalize(a) === norm);
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
export default function EscapeRoomPage() {
  const [roomIndex, setRoomIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hintsShown, setHintsShown] = useState(0);
  const [inputState, setInputState] = useState<'idle' | 'error' | 'success'>('idle');
  const [feedback, setFeedback] = useState('');
  const [completed, setCompleted] = useState(false);
  const [codeDigits, setCodeDigits] = useState<string[]>(Array(8).fill(''));
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advancing = useRef(false);
  const room = ROOMS[roomIndex];
  const progressPct = Math.round((roomIndex / TOTAL_ROOMS) * 100);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const nextRoom = () => {
    setAnswer('');
    setHintsShown(0);
    setInputState('idle');
    setFeedback('');
    setCodeDigits(Array(8).fill(''));
    advancing.current = false;
    setRoomIndex(index => index + 1);
  };

  const showHint = () => setHintsShown(count => Math.min(count + 1, room.hints.length));

  const submit = (value: string) => {
    if (!value.trim() || advancing.current) return;
    if (timer.current) clearTimeout(timer.current);
    if (checkAnswer(value, room.validAnswers)) {
      advancing.current = true;
      setInputState('success');
      setFeedback(room.type === 'codigo' ? '¡Código correcto! 🔓' : '¡Correcto! 🎉');
      timer.current = setTimeout(() => {
        if (roomIndex + 1 >= TOTAL_ROOMS) {
          try { localStorage.setItem('escape_room_completed', 'true'); } catch { /* storage unavailable */ }
          setCompleted(true);
        } else nextRoom();
      }, 700);
    } else {
      setInputState('error');
      setFeedback('Casi... prueba otra vez. ¡Tú puedes! 💜');
      showHint();
      timer.current = setTimeout(() => setInputState('idle'), 500);
    }
  };

  const handleSubmit = () => submit(answer);
  const handleCodeSubmit = () => {
    if (codeDigits.every(Boolean)) submit(codeDigits.join(''));
  };

  const handleDigit = (index: number, value: string) => {
    if (advancing.current) return;
    const digit = value.replace(/\D/g, '').slice(-1);
    setCodeDigits(previous => previous.map((old, i) => i === index ? digit : old));
    if (digit && index < 7) digitRefs.current[index + 1]?.focus();
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) digitRefs.current[index - 1]?.focus();
    if (e.key === 'Enter') handleCodeSubmit();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    if (advancing.current) return;
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8).split('');
    setCodeDigits(Array.from({ length: 8 }, (_, index) => digits[index] || ''));
    digitRefs.current[Math.min(digits.length, 7)]?.focus();
  };

  const hintsPanel = (
    <section className="escape-room__hints" aria-label="Ayudas de esta sala">
      <button className="escape-room__hint-button" type="button" onClick={showHint}
        disabled={hintsShown >= room.hints.length || inputState === 'success'}>
        💡 {hintsShown === 0 ? 'Necesito una pista' : hintsShown < room.hints.length ? 'Ver otra pista' : 'Ya viste todas las pistas'}
        <span>{hintsShown}/{room.hints.length}</span>
      </button>
      <div aria-live="polite">
        {room.hints.slice(0, hintsShown).map((hint, index) => (
          <div key={index} className="escape-room__hint">
            <span className="escape-room__hint-icon" aria-hidden="true">💡</span>
            <div><strong>Pista {index + 1} · {['Orientación', 'Más cerca', 'Casi resuelto'][index]}</strong><p className="escape-room__hint-text">{hint}</p></div>
          </div>
        ))}
      </div>
    </section>
  );

  // ─────────────────────────────────────────────
  // FINAL SCREEN
  // ─────────────────────────────────────────────
  if (completed) {
    return (
      <ProtectedRoute>
        <Navigation />
        <div className="app-page">
          <div className="escape-room">
            <div className="escape-room__final">
              {['💜', '✨', '🌟', '💫', '🎉', '💜', '✨'].map((heart, index) => <span className="escape-heart" key={index} aria-hidden="true" style={{ left: `${10 + index * 13}%`, animationDelay: `${index * 0.14}s` }}>{heart}</span>)}
              <div className="escape-room__final-header">
                <span className="escape-room__final-icon">🎉</span>
                <h1 className="escape-room__final-title">¡Lo lograste!</h1>
                <p className="escape-room__final-sub">
                  Completaste todas las salas. Te lo mereces 💜
                </p>
              </div>

              {/* ── CARTA FINAL ── */}
              <div className="escape-room__letter">
                <span className="escape-room__letter-label">Una carta para ti</span>
                <div className="escape-room__letter-text">
                  {/*
                   * ════════════════════════════════════════════
                   * TEXTO DE LA CARTA — rellena aquí tu mensaje
                   * Ejemplo:
                   *   <p>Carolina, si estás leyendo esto es porque...</p>
                   *   <p>Siempre te voy a querer. — André</p>
                   * ════════════════════════════════════════════
                   */}
                  <p style={{ color: 'rgba(192,132,252,0.5)', fontStyle: 'italic' }}>
                    ✍️ Carta en preparación... muy pronto estará aquí.
                  </p>
                </div>
              </div>

              {/* ── CLAVE DE /prohibido ── */}
              <div className="escape-room__key-box">
                <span className="escape-room__key-label">Tu clave para la zona prohibida 🚫</span>
                <span className="escape-room__key-value">07122022</span>
                <span className="escape-room__key-hint">
                  Úsala en la sección &ldquo;Prohibido&rdquo; del menú
                </span>
              </div>

              <Link href="/prohibido" className="escape-room__final-link">
                🚫 Ir a la zona prohibida
              </Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // ─────────────────────────────────────────────
  // REVEAL ROOM (Sala 4)
  // ─────────────────────────────────────────────
  if (room.type === 'reveal') {
    return (
      <ProtectedRoute>
        <Navigation />
        <div className="app-page">
          <div className="escape-room">
            <Link href="/dashboard" className="escape-room__back">← Volver al Dashboard</Link>

            <div className="escape-room__header">
              <span className="escape-room__header-icon">🔐</span>
              <h1>Escape Room</h1>
              <p>Un juego de preguntas sobre nosotros</p>
            </div>

            <div className="escape-room__progress">
              <div className="escape-room__progress-label">
                <span>Sala 4 de {TOTAL_ROOMS}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="escape-room__progress-bar">
                <div className="escape-room__progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="escape-room__card">
              <span className="escape-room__badge">🔓 Sala 4 · Revelación</span>
              <div className="escape-room__reveal">
                <p className="escape-room__reveal-label">Las dos frases que descubriste forman esto:</p>
                <p className="escape-room__reveal-phrase">Te pienso mucho, te amo más 💜</p>
                <p className="escape-room__reveal-sub">Y eso nunca va a cambiar.</p>
                <button className="escape-room__reveal-btn" onClick={nextRoom}>
                  Continuar →
                </button>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // ─────────────────────────────────────────────
  // CODE ROOM (Sala final)
  // ─────────────────────────────────────────────
  if (room.type === 'codigo') {
    return (
      <ProtectedRoute>
        <Navigation />
        <div className="app-page">
          <div className="escape-room">
            <Link href="/dashboard" className="escape-room__back">← Volver al Dashboard</Link>

            <div className="escape-room__header">
              <span className="escape-room__header-icon">🔐</span>
              <h1>Escape Room</h1>
              <p>Un juego de preguntas sobre nosotros</p>
            </div>

            <div className="escape-room__progress">
              <div className="escape-room__progress-label">
                <span>Sala final de {TOTAL_ROOMS}</span>
                <span>¡Ya casi! 🎉</span>
              </div>
              <div className="escape-room__progress-bar">
                <div className="escape-room__progress-fill" style={{ width: '95%' }} />
              </div>
            </div>

            <div className="escape-room__card">
              <span className="escape-room__badge">🔒 {room.badge}</span>

              <p className="escape-room__question">{room.question}</p>

              <div className="escape-room__code-wrap" onPaste={handlePaste}>
                {codeDigits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => { digitRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    disabled={inputState === 'success'}
                    value={d}
                    onChange={(e) => handleDigit(i, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(i, e)}
                    className={`escape-room__code-digit${
                      inputState === 'error' ? ' escape-room__code-digit--error' : ''
                    }${inputState === 'success' ? ' escape-room__code-digit--success' : ''}`}
                    aria-label={`Dígito ${i + 1} del código`}
                  />
                ))}
              </div>

              {feedback && (
                <p role="status" className={`escape-room__feedback escape-room__feedback--${inputState === 'success' ? 'success' : 'error'}`}>
                  {feedback}
                </p>
              )}

              <button className="escape-room__submit" onClick={handleCodeSubmit} disabled={inputState === 'success' || !codeDigits.every(Boolean)}>
                Desbloquear 🔓
              </button>

              {hintsPanel}
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // ─────────────────────────────────────────────
  // STANDARD ROOMS (pregunta, acrónico, acertijo)
  // ─────────────────────────────────────────────
  return (
    <ProtectedRoute>
      <Navigation />
      <div className="app-page">
        <div className="escape-room">
          <Link href="/dashboard" className="escape-room__back">← Volver al Dashboard</Link>

          <div className="escape-room__header">
            <span className="escape-room__header-icon">🔐</span>
            <h1>Escape Room</h1>
            <p>Un juego de preguntas sobre nosotros</p>
          </div>

          <div className="escape-room__progress">
            <div className="escape-room__progress-label">
              <span>
                Sala {room.id} de {TOTAL_ROOMS}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="escape-room__progress-bar">
              <div
                className="escape-room__progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="escape-room__card" key={roomIndex}>
            <span className="escape-room__badge">🔑 {room.badge}</span>

            {/* Riddle icon */}
            {room.type === 'acertijo' && room.riddleIcon && (
              <span className="escape-room__riddle-icon">{room.riddleIcon}</span>
            )}

            {/* Question */}
            <p className="escape-room__question">{room.question}</p>

            {/* Cipher paragraph */}
            {room.type === 'acrónico' && room.cipher && (
              <div className="escape-room__cipher">
                <em>&ldquo;{room.cipher}&rdquo;</em>
                <span className="escape-room__cipher-hint">
                  💡 Primera letra de cada palabra
                </span>
              </div>
            )}

            {/* Answer input */}
            <div className="escape-room__input-wrap">
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
                disabled={inputState === 'success'}
                placeholder="Escribe tu respuesta..."
                className={`escape-room__input${
                  inputState === 'error' ? ' escape-room__input--error' : ''
                }${inputState === 'success' ? ' escape-room__input--success' : ''}`}
                aria-label="Respuesta"
                autoComplete="off"
              />
              <button
                className="escape-room__submit"
                onClick={handleSubmit}
                disabled={inputState === 'success' || !answer.trim()}
              >
                Comprobar ✓
              </button>
            </div>

            {/* Feedback */}
            {feedback && (
              <p role="status"
                className={`escape-room__feedback escape-room__feedback--${
                  inputState === 'success' ? 'success' : 'error'
                }`}
              >
                {feedback}
              </p>
            )}

            {hintsPanel}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
