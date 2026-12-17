'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Navigation from '@/components/layout/Navigation';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const PAGE_SIZE = 48;
const imageUrl = (name: string) => '/images/boveda/' + encodeURIComponent(name);

function MemoryImage({ name, index, full = false }: { name: string; index: number; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <span className="memory-fallback">📷 Imagen no disponible</span> : (
    <Image src={imageUrl(name)} alt={`Recuerdo ${index + 1}`} fill
      sizes={full ? '100vw' : '(max-width: 540px) 50vw, (max-width: 900px) 33vw, 25vw'}
      className={full ? 'memory-image--full' : 'memory-image'}
      onError={() => setFailed(true)} />
  );
}

export default function BovedaPage() {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = selected !== null;

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/boveda-images', { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('No se pudieron cargar los recuerdos');
        return res.json();
      })
      .then(data => {
        if (!Array.isArray(data.images)) throw new Error('Lista inválida');
        setImages(data.images.filter((name: unknown): name is string => typeof name === 'string'));
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const move = (delta: number) => setSelected(index =>
    index === null ? null : Math.max(0, Math.min(images.length - 1, index + delta))
  );

  return (
    <ProtectedRoute>
      <Navigation />
      <main className="module-page memory-page">
        <div className="memory-container">
          <Link href="/dashboard" className="memory-back module-page__back">← Volver al Dashboard</Link>
          <header className="memory-header">
            <span aria-hidden="true">📸</span>
            <h1>Bóveda de Recuerdos</h1>
            <p>Los momentos que guardamos en el corazón,<br />capturados en el tiempo para siempre</p>
            {!loading && !error && images.length > 0 && <p className="memory-count">{images.length} recuerdos preciados · Elige una foto para verla o descargarla.</p>}
          </header>
          {loading ? (
            <p className="memory-state" role="status">⏳ Cargando tus recuerdos...</p>
          ) : error ? (
            <div className="memory-state" role="alert">
              <p>No se pudieron cargar los recuerdos.</p>
              <button className="memory-action" onClick={() => { setError(false); setLoading(true); setRetry(n => n + 1); }}>Reintentar</button>
            </div>
          ) : images.length ? (
            <>
              <div className="memory-grid">
                {images.slice(0, visible).map((name, index) => (
                  <article className="memory-card" key={name}>
                    <button className="memory-preview" onClick={() => setSelected(index)} aria-label={`Ver recuerdo ${index + 1}`}>
                      <MemoryImage name={name} index={index} />
                    </button>
                    <a className="memory-download" href={imageUrl(name)} download={name} aria-label={`Descargar recuerdo ${index + 1}`} title="Descargar foto original">↓ <span>Descargar</span></a>
                  </article>
                ))}
              </div>
              {visible < images.length && <div className="memory-more">
                <p>Mostrando {visible} de {images.length} recuerdos</p>
                <button className="memory-action" onClick={() => setVisible(n => n + PAGE_SIZE)}>Ver más recuerdos 💜</button>
              </div>}
            </>
          ) : <p className="memory-state">La bóveda está lista para tus recuerdos 💜</p>}
        </div>
        {selected !== null && (
          <dialog ref={dialogRef} className="memory-dialog" aria-label="Recuerdo en pantalla completa"
            onCancel={e => { e.preventDefault(); setSelected(null); }}
            onClick={e => { if (e.target === e.currentTarget) setSelected(null); }}
            onKeyDown={e => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                move(e.key === 'ArrowLeft' ? -1 : 1);
              }
            }}>
            <div className="memory-dialog-inner">
              <div className="memory-toolbar">
                <span aria-live="polite">{selected + 1} / {images.length}</span>
                <a className="memory-action" href={imageUrl(images[selected])} download={images[selected]}>↓ Descargar foto</a>
                <button className="memory-icon" onClick={() => setSelected(null)} aria-label="Cerrar">✕</button>
              </div>
              <div className="memory-full" key={images[selected]}>
                <MemoryImage name={images[selected]} index={selected} full />
              </div>
              <div className="memory-dialog-nav">
                <button className="memory-icon" disabled={selected === 0} onClick={() => move(-1)} aria-label="Foto anterior">‹</button>
                <button className="memory-icon" disabled={selected === images.length - 1} onClick={() => move(1)} aria-label="Foto siguiente">›</button>
              </div>
            </div>
          </dialog>
        )}
      </main>
    </ProtectedRoute>
  );
}
