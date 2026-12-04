'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

type Scene = 'welcome' | 'envelope' | 'letter' | 'candles' | 'tulip';

interface BrownHeart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

const RAMP = ' .,:;~_-=+*!ilrcvxzoabdhkpqwm0O8&%#$@BMW';

const LETTER_TEXT =
  'Felices no 4 años amor, perdón por no poder estar contigo este diciembre, por haber arruinado todo y por ser una mala experiencia en tu vida, no vengo a pedirte que regreses con esto, vengo a terminar de desmostar el amor que siento por ti haciendo algo que te guste y que posiblemente te haga llorar, pero no te preocupes, yo te veo muy bien como estas, estas muy feliz y te ves mejor, eso es lo importante, igual el dia de hoy prendere una velita por ti, por mi y por los dos.';

interface AsciiGiftModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AsciiGiftModal({ open, onClose }: AsciiGiftModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scene, setScene] = useState<Scene>('welcome');
  const [topCaption, setTopCaption] = useState('');
  const [letterTyped, setLetterTyped] = useState('');
  const [showAction, setShowAction] = useState(false);
  const [showReplay, setShowReplay] = useState(false);

  // Animation mutable state inside ref to avoid restarting RAF loop
  const animRef = useRef({
    scene: 'welcome' as Scene,
    sceneTime: 0,
    envelopeOpenProgress: 0,
    envelopeOpening: false,
    tulipBloom: 0,
    brownHearts: [] as BrownHeart[],
  });

  const typeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (typeTimerRef.current) {
      clearInterval(typeTimerRef.current);
      typeTimerRef.current = null;
    }
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const typeText = useCallback(
    (text: string, speed: number, setter: (val: string) => void, onDone?: () => void) => {
      if (typeTimerRef.current) clearInterval(typeTimerRef.current);
      setter('');
      let i = 0;
      typeTimerRef.current = setInterval(() => {
        i++;
        setter(text.slice(0, i));
        if (i >= text.length) {
          if (typeTimerRef.current) clearInterval(typeTimerRef.current);
          typeTimerRef.current = null;
          onDone?.();
        }
      }, speed);
    },
    []
  );

  const goToScene = useCallback(
    (next: Scene) => {
      clearTimers();
      animRef.current.scene = next;
      animRef.current.sceneTime = 0;
      setScene(next);
      setShowAction(false);
      setShowReplay(false);

      if (next === 'welcome') {
        typeText('> Bienvenida Carolina', 85, setTopCaption, () => {
          setShowAction(true);
        });
      } else if (next === 'envelope') {
        animRef.current.envelopeOpenProgress = 0;
        animRef.current.envelopeOpening = false;
        setTopCaption('> Toca el sobre para abrirlo...');
        setShowAction(true);
      } else if (next === 'letter') {
        setTopCaption('> Carta');
        typeText(LETTER_TEXT, 22, setLetterTyped, () => {
          setShowAction(true);
        });
      } else if (next === 'candles') {
        setTopCaption('> Prendiendo una velita por ti, por mí y por los dos...');
        delayTimerRef.current = setTimeout(() => {
          if (animRef.current.scene === 'candles') {
            setShowAction(true);
          }
        }, 3200);
      } else if (next === 'tulip') {
        animRef.current.tulipBloom = 0;
        animRef.current.brownHearts = [];
        typeText(
          '> Se que te encantan las flores, los tulipanes, te regalo el ultimo',
          50,
          setTopCaption,
          () => {
            setShowReplay(true);
          }
        );
      }
    },
    [clearTimers, typeText]
  );

  const startEnvelopeOpen = useCallback(() => {
    if (animRef.current.envelopeOpening) return;
    animRef.current.envelopeOpening = true;
    setShowAction(false);
    setTopCaption('> Abriendo sobre...');
  }, []);

  const handleAction = () => {
    if (scene === 'welcome') goToScene('envelope');
    else if (scene === 'envelope') startEnvelopeOpen();
    else if (scene === 'letter') goToScene('candles');
    else if (scene === 'candles') goToScene('tulip');
  };

  useEffect(() => {
    if (!open) {
      clearTimers();
      return;
    }

    goToScene('welcome');

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    const canvas = canvasRef.current;
    if (!canvas) return () => window.removeEventListener('keydown', handleKey);
    const aCtx = canvas.getContext('2d');
    if (!aCtx) return () => window.removeEventListener('keydown', handleKey);

    const offCanvas = document.createElement('canvas');
    const oCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!oCtx) return () => window.removeEventListener('keydown', handleKey);

    let cols = 100;
    let rows = 50;
    let cellW = 9;
    let cellH = 15;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      cellW = w < 640 ? 6.8 : 9.2;
      cellH = w < 640 ? 11.5 : 15.0;
      cols = Math.max(48, Math.floor(w / cellW));
      rows = Math.max(28, Math.floor(h / cellH));
      offCanvas.width = cols;
      offCanvas.height = rows;
    };
    resize();
    window.addEventListener('resize', resize);

    const drawHeart = (cx: number, cy: number, size: number, r: number, g: number, b: number, alpha: number) => {
      oCtx.save();
      oCtx.translate(cx, cy);
      oCtx.scale(size, size);
      oCtx.beginPath();
      oCtx.moveTo(0, 0.28);
      oCtx.bezierCurveTo(-0.55, -0.35, -1.25, 0.12, 0, 1.0);
      oCtx.bezierCurveTo(1.25, 0.12, 0.55, -0.35, 0, 0.28);
      oCtx.closePath();
      oCtx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      oCtx.fill();
      oCtx.restore();
    };

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const state = animRef.current;
      state.sceneTime += dt;

      if (state.scene === 'envelope' && state.envelopeOpening) {
        state.envelopeOpenProgress = Math.min(1, state.envelopeOpenProgress + dt * 0.9);
        if (state.envelopeOpenProgress >= 1) {
          state.envelopeOpening = false;
          goToScene('letter');
        }
      }

      if (state.scene === 'tulip' && state.tulipBloom < 1) {
        state.tulipBloom = Math.min(1, state.tulipBloom + dt * 0.22);
      }

      oCtx.fillStyle = '#000000';
      oCtx.fillRect(0, 0, cols, rows);

      const t = state.sceneTime;
      if (state.scene === 'welcome') {
        const pulse = 1 + Math.sin(t * 2.5) * 0.06;
        const r = Math.min(cols, rows * 1.4) * 0.18 * pulse;
        drawHeart(cols / 2, rows / 2 + 1 - r * 0.45, r, 192, 132, 252, 0.95);
      } else if (state.scene === 'envelope') {
        const w = Math.min(cols * 0.56, 48);
        const h = w * 0.46;
        const x0 = (cols - w) / 2;
        const y0 = (rows - h) / 2 + 2;

        oCtx.fillStyle = '#7e22ce';
        oCtx.fillRect(x0, y0, w, h);

        if (state.envelopeOpenProgress > 0.15) {
          const lift = (state.envelopeOpenProgress - 0.15) * h * 0.85;
          oCtx.fillStyle = '#faf5ff';
          oCtx.fillRect(x0 + w * 0.12, y0 - lift * 0.55, w * 0.76, h * 0.72);
        }

        oCtx.strokeStyle = '#d8b4fe';
        oCtx.lineWidth = 1.6;
        oCtx.strokeRect(x0, y0, w, h);

        oCtx.fillStyle = '#9333ea';
        oCtx.beginPath();
        oCtx.moveTo(x0, y0 + h);
        oCtx.lineTo(x0 + w / 2, y0 + h * 0.45);
        oCtx.lineTo(x0 + w, y0 + h);
        oCtx.closePath();
        oCtx.fill();

        const flapY = y0 + h * 0.55 * (1 - 2 * state.envelopeOpenProgress);
        oCtx.fillStyle = state.envelopeOpenProgress > 0.5 ? '#a855f7' : '#c084fc';
        oCtx.beginPath();
        oCtx.moveTo(x0, y0);
        oCtx.lineTo(x0 + w / 2, flapY);
        oCtx.lineTo(x0 + w, y0);
        oCtx.closePath();
        oCtx.fill();

        if (state.envelopeOpenProgress < 0.35) {
          drawHeart(x0 + w / 2, y0 + h * 0.48, 2.6, 210, 166, 121, 1);
        }
      } else if (state.scene === 'candles') {
        const gap = Math.min(cols * 0.25, 22);
        const cx = cols / 2;
        const baseY = rows * 0.78;
        const cw = Math.max(7, Math.min(11, cols * 0.085));

        const candles = [
          { x: cx - gap, h: rows * 0.3, delay: 0.4, colors: ['#e9d5ff', '#a855f7', '#581c87'] },
          { x: cx, h: rows * 0.36, delay: 2.0, colors: ['#c084fc', '#9333ea', '#10b981'] },
          { x: cx + gap, h: rows * 0.3, delay: 1.2, colors: ['#bbf7d0', '#22c55e', '#14532d'] },
        ];

        candles.forEach((c) => {
          const grad = oCtx.createLinearGradient(c.x - cw / 2, baseY - c.h, c.x + cw / 2, baseY);
          grad.addColorStop(0, c.colors[0]);
          grad.addColorStop(0.5, c.colors[1]);
          grad.addColorStop(1, c.colors[2]);
          oCtx.fillStyle = grad;
          oCtx.fillRect(c.x - cw / 2, baseY - c.h, cw, c.h);

          oCtx.fillStyle = '#9ca3af';
          oCtx.fillRect(c.x - 0.5, baseY - c.h - 2, 1, 2);

          if (t > c.delay) {
            const litAmt = Math.min(1, (t - c.delay) / 0.6);
            const sway = Math.sin(t * 7 + c.x) * 0.8;
            const fh = (5.2 + Math.sin(t * 11 + c.x) * 0.7) * litAmt;
            const fg = oCtx.createRadialGradient(
              c.x + sway * 0.5,
              baseY - c.h - 3.5,
              0.4,
              c.x,
              baseY - c.h - 3.5,
              fh * 1.4
            );
            fg.addColorStop(0, '#ffffff');
            fg.addColorStop(0.35, '#fde047');
            fg.addColorStop(0.7, '#fb923c');
            fg.addColorStop(1, 'rgba(0,0,0,0)');
            oCtx.fillStyle = fg;
            oCtx.beginPath();
            oCtx.ellipse(c.x + sway * 0.5, baseY - c.h - 3.8, fh * 0.75, fh * 1.1, 0, 0, Math.PI * 2);
            oCtx.fill();
          }
        });
      } else if (state.scene === 'tulip') {
        const cx = cols / 2;
        const baseY = rows * 0.88;
        const scale = Math.min(cols / 95, rows / 48);
        const p = Math.min(1, state.tulipBloom);
        const stemP = Math.min(1, p / 0.45);
        const leafP = Math.max(0, Math.min(1, (p - 0.25) / 0.35));
        const headP = Math.max(0, Math.min(1, (p - 0.35) / 0.65));

        if (stemP > 0) {
          oCtx.strokeStyle = '#22c55e';
          oCtx.lineWidth = Math.max(1.8, 2.6 * scale);
          oCtx.lineCap = 'round';
          oCtx.beginPath();
          oCtx.moveTo(cx, baseY);
          oCtx.quadraticCurveTo(cx - 1.5 * scale, baseY - 10 * scale, cx, baseY - 21 * scale * stemP);
          oCtx.stroke();
        }

        if (leafP > 0) {
          oCtx.save();
          oCtx.globalAlpha = leafP;
          const lg = oCtx.createLinearGradient(cx - 12 * scale, baseY - 12 * scale, cx, baseY);
          lg.addColorStop(0, '#4ade80');
          lg.addColorStop(1, '#15803d');
          oCtx.fillStyle = lg;

          oCtx.beginPath();
          oCtx.moveTo(cx, baseY - 3 * scale);
          oCtx.quadraticCurveTo(cx - 14 * scale, baseY - 9 * scale, cx - 10 * scale, baseY - 18 * scale);
          oCtx.quadraticCurveTo(cx - 4 * scale, baseY - 11 * scale, cx, baseY - 5 * scale);
          oCtx.fill();

          oCtx.beginPath();
          oCtx.moveTo(cx, baseY - 2 * scale);
          oCtx.quadraticCurveTo(cx + 14 * scale, baseY - 8 * scale, cx + 10 * scale, baseY - 16 * scale);
          oCtx.quadraticCurveTo(cx + 4 * scale, baseY - 10 * scale, cx, baseY - 4 * scale);
          oCtx.fill();
          oCtx.restore();
        }

        if (headP > 0) {
          const hy = baseY - 21 * scale;
          const openAmt = 0.35 + 0.65 * headP;
          const hs = (0.45 + 0.55 * headP) * scale;

          oCtx.save();
          oCtx.translate(cx, hy);

          const cg = oCtx.createLinearGradient(0, -16 * hs, 0, 2 * hs);
          cg.addColorStop(0, '#faf5ff');
          cg.addColorStop(0.35, '#c084fc');
          cg.addColorStop(1, '#6b21a8');
          oCtx.fillStyle = cg;
          oCtx.beginPath();
          oCtx.moveTo(0, 1 * hs);
          oCtx.bezierCurveTo(-7 * hs, -4 * hs, -6.5 * hs, -14 * hs, 0, -17 * hs);
          oCtx.bezierCurveTo(6.5 * hs, -14 * hs, 7 * hs, -4 * hs, 0, 1 * hs);
          oCtx.fill();

          const plg = oCtx.createLinearGradient(-10 * hs, -13 * hs, 0, 2 * hs);
          plg.addColorStop(0, '#f3e8ff');
          plg.addColorStop(0.45, '#a855f7');
          plg.addColorStop(1, '#4c1d95');
          oCtx.fillStyle = plg;
          oCtx.beginPath();
          oCtx.moveTo(0, 1.5 * hs);
          oCtx.bezierCurveTo(-12 * hs * openAmt, -2 * hs, -11 * hs * openAmt, -12 * hs, -4.5 * hs * openAmt, -14.5 * hs);
          oCtx.bezierCurveTo(-1 * hs, -10 * hs, 0, -4 * hs, 0, 1.5 * hs);
          oCtx.fill();

          const prg = oCtx.createLinearGradient(10 * hs, -13 * hs, 0, 2 * hs);
          prg.addColorStop(0, '#f3e8ff');
          prg.addColorStop(0.45, '#a855f7');
          prg.addColorStop(1, '#4c1d95');
          oCtx.fillStyle = prg;
          oCtx.beginPath();
          oCtx.moveTo(0, 1.5 * hs);
          oCtx.bezierCurveTo(12 * hs * openAmt, -2 * hs, 11 * hs * openAmt, -12 * hs, 4.5 * hs * openAmt, -14.5 * hs);
          oCtx.bezierCurveTo(1 * hs, -10 * hs, 0, -4 * hs, 0, 1.5 * hs);
          oCtx.fill();

          oCtx.restore();

          if (p > 0.85) {
            if (Math.random() < 0.09) {
              state.brownHearts.push({
                x: cx + (Math.random() - 0.5) * 10 * scale,
                y: hy - 11 * scale,
                vx: (Math.random() - 0.5) * 0.08,
                vy: -(0.12 + Math.random() * 0.12),
                size: (1.6 + Math.random() * 1.4) * scale,
                alpha: 1,
              });
            }

            for (let i = state.brownHearts.length - 1; i >= 0; i--) {
              const bh = state.brownHearts[i];
              bh.x += bh.vx + Math.sin(bh.y * 0.3) * 0.04;
              bh.y += bh.vy;
              bh.alpha -= 0.008;
              if (bh.alpha <= 0 || bh.y < 2) {
                state.brownHearts.splice(i, 1);
              } else {
                drawHeart(bh.x, bh.y, bh.size, 214, 170, 124, bh.alpha);
              }
            }
          }
        }
      }

      const imgData = oCtx.getImageData(0, 0, cols, rows).data;
      aCtx.fillStyle = '#000000';
      aCtx.fillRect(0, 0, canvas.width, canvas.height);

      const fontSize = Math.floor(cellH * 0.92);
      aCtx.font = `600 ${fontSize}px Consolas, "Courier New", monospace`;
      aCtx.textBaseline = 'top';
      aCtx.textAlign = 'left';

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = (y * cols + x) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          if (lum < 0.06) continue;

          const shimmer = Math.sin(x * 0.7 + y * 0.5 + state.sceneTime * 4.5) * 0.04;
          const adjLum = Math.max(0.06, Math.min(0.99, lum + shimmer));
          const ch = RAMP[Math.floor(adjLum * (RAMP.length - 1))];

          const br = Math.min(255, Math.floor(r * 1.15));
          const bg = Math.min(255, Math.floor(g * 1.15));
          const bb = Math.min(255, Math.floor(b * 1.15));

          aCtx.fillStyle = `rgb(${br},${bg},${bb})`;
          aCtx.fillText(ch, x * cellW, y * cellH);
        }
      }

      if (state.scene === 'candles') {
        const gap = Math.min(cols * 0.25, 22) * cellW;
        const cx = canvas.width / 2;
        const labelY = rows * 0.78 * cellH + 14;
        aCtx.font = `700 ${Math.max(13, Math.floor(fontSize * 1.05))}px Consolas, "Courier New", monospace`;
        aCtx.textAlign = 'center';

        aCtx.fillStyle = '#c084fc';
        aCtx.fillText('Carolina', cx - gap, labelY);

        const mixGrad = aCtx.createLinearGradient(cx - 26, labelY, cx + 26, labelY);
        mixGrad.addColorStop(0, '#c084fc');
        mixGrad.addColorStop(1, '#4ade80');
        aCtx.fillStyle = mixGrad;
        aCtx.fillText('AMOR', cx, labelY);

        aCtx.fillStyle = '#4ade80';
        aCtx.fillText('Andrés', cx + gap, labelY);
        aCtx.textAlign = 'left';
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimers();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, clearTimers, goToScene, onClose]);

  if (!open) return null;

  const actionLabel =
    scene === 'welcome' || scene === 'envelope'
      ? '[ abrir sobre ]'
      : scene === 'letter'
        ? '[ encender velitas ]'
        : '[ continuar ]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sorpresa especial ASCII"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: '#000000',
        fontFamily: 'Consolas, "Courier New", monospace',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        onClick={() => {
          if (scene === 'envelope' && !animRef.current.envelopeOpening) {
            startEnvelopeOpen();
          }
        }}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          cursor: scene === 'envelope' ? 'pointer' : 'default',
        }}
      />

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 2020,
          padding: '0.45rem 0.9rem',
          background: 'rgba(15, 10, 25, 0.85)',
          color: '#e9d5ff',
          border: '1px solid rgba(192, 132, 252, 0.4)',
          fontFamily: 'Consolas, "Courier New", monospace',
          fontSize: '0.82rem',
          cursor: 'pointer',
        }}
      >
        [ cerrar ✕ ]
      </button>

      {/* Overlay UI */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2.2rem 1rem 2rem',
          zIndex: 2010,
        }}
      >
        <div
          style={{
            fontSize: 'clamp(0.95rem, 2.5vw, 1.3rem)',
            color: '#f5f3ff',
            textAlign: 'center',
            textShadow: '0 0 14px rgba(192, 132, 252, 0.55)',
            maxWidth: '760px',
            lineHeight: 1.5,
            minHeight: '2.2rem',
            paddingRight: '3.5rem',
          }}
        >
          {topCaption}
        </div>

        {scene === 'letter' && (
          <div
            style={{
              pointerEvents: 'auto',
              maxWidth: '660px',
              width: '92%',
              background: 'rgba(5, 3, 10, 0.92)',
              border: '1px solid rgba(192, 132, 252, 0.45)',
              padding: '1.6rem 1.5rem',
              boxShadow: '0 0 40px rgba(147, 51, 234, 0.28)',
              textAlign: 'left',
              maxHeight: '62vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                fontSize: '0.78rem',
                color: '#c084fc',
                marginBottom: '0.85rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              &gt; carta_para_carolina.txt
            </div>
            <div
              style={{
                fontSize: 'clamp(0.88rem, 2.2vw, 1rem)',
                lineHeight: 1.8,
                color: '#faf5ff',
                whiteSpace: 'pre-wrap',
              }}
            >
              {letterTyped}
            </div>
          </div>
        )}

        <div style={{ pointerEvents: 'auto', display: 'flex', gap: '0.85rem' }}>
          {showAction && (
            <button
              type="button"
              onClick={handleAction}
              style={{
                fontFamily: 'Consolas, "Courier New", monospace',
                fontSize: '0.86rem',
                padding: '0.65rem 1.35rem',
                background: 'rgba(15, 10, 25, 0.9)',
                color: '#e9d5ff',
                border: '1px solid rgba(192, 132, 252, 0.5)',
                cursor: 'pointer',
                letterSpacing: '0.05em',
              }}
            >
              {actionLabel}
            </button>
          )}

          {showReplay && (
            <button
              type="button"
              onClick={() => goToScene('welcome')}
              style={{
                fontFamily: 'Consolas, "Courier New", monospace',
                fontSize: '0.86rem',
                padding: '0.65rem 1.35rem',
                background: 'rgba(15, 10, 25, 0.9)',
                color: '#e9d5ff',
                border: '1px solid rgba(192, 132, 252, 0.5)',
                cursor: 'pointer',
                letterSpacing: '0.05em',
              }}
            >
              [ repetir ]
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
