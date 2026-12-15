import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut, Maximize2, Minimize2, MoveHorizontal } from 'lucide-react';

/*
  Document viewer panel for .pptx and .docx files.
  Opens over half of the screen (right side on desktop, bottom sheet on phones) so the
  website stays visible; Expand switches to full screen. Renders inside the page, never
  in a new tab. Both renderers are loaded on demand.
*/

const asset = (file) => new URL(file, document.baseURI).href;
const SLIDE_W = 960;
const SLIDE_H = 540;

export default function DocViewer({ doc, onClose }) {
  const panelRef = useRef(null);
  const stageRef = useRef(null);
  const hostRef = useRef(null);
  const engine = useRef(null);
  const [status, setStatus] = useState('loading');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [size, setSize] = useState('half');
  const isSlides = doc.type === 'pptx';
  const unit = isSlides ? 'Slide' : 'Page';
  const ready = status === 'ready';

  // Focus the panel on open; give focus back to the button that opened it on close.
  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current?.querySelector('.vbtn-close')?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, []);

  // Full screen hides the page behind it, so stop it scrolling.
  useEffect(() => {
    document.documentElement.classList.toggle('viewer-full', size === 'full');
    return () => document.documentElement.classList.remove('viewer-full');
  }, [size]);

  // Load and render the document.
  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    (async () => {
      try {
        const res = await fetch(asset(doc.file));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        if (cancelled) return;
        if (isSlides) {
          const { init } = await import('pptx-preview');
          // All slides stacked in one vertical scroll, like the report.
          const previewer = init(host, { width: SLIDE_W, height: SLIDE_H, mode: 'list' });
          await previewer.preview(buf);
          if (cancelled) return;
          const pages = [...host.querySelectorAll('.pptx-preview-slide-wrapper')];
          const stage = stageRef.current;
          engine.current = {
            pages,
            goTo: (i) => {
              const top = pages[i].getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - 16;
              stage.scrollTo({ top, behavior: 'smooth' });
            },
          };
          setTotal(pages.length);
        } else {
          const { renderAsync } = await import('docx-preview');
          await renderAsync(buf, host, host, { className: 'docx', inWrapper: true, breakPages: true, experimental: true });
          if (cancelled) return;
          const pages = [...host.querySelectorAll('section.docx')];
          const stage = stageRef.current;
          engine.current = {
            pages,
            pageW: pages[0]?.offsetWidth || 794, // measured at zoom 1
            goTo: (i) => {
              const top = pages[i].getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - 16;
              stage.scrollTo({ top, behavior: 'smooth' });
            },
          };
          setTotal(pages.length);
        }
        setPage(0);
        setStatus('ready');
      } catch (err) {
        console.error(err);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      host.innerHTML = '';
      engine.current = null;
    };
  }, [doc.file, isSlides]);

  // Fit the content to the panel, and keep fitting it when the panel is resized or expanded.
  const fit = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !ready) return;
    if (isSlides) {
      // Fit the slide width to the panel; slides scroll vertically.
      const s = Math.min(1.4, (stage.clientWidth - 48) / SLIDE_W);
      hostRef.current.style.zoom = Math.max(0.2, s);
    } else if (autoFit) {
      const pageW = engine.current?.pageW || 794;
      setZoom(Math.min(1.5, Math.max(0.3, Math.floor(((stage.clientWidth - 40) / pageW) * 100) / 100)));
    }
  }, [isSlides, ready, autoFit]);

  useLayoutEffect(() => {
    fit();
    const ro = new ResizeObserver(fit);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [fit]);

  // Both documents scroll: keep the page/slide counter in step with the scroll position.
  useEffect(() => {
    if (!ready) return;
    const stage = stageRef.current;
    const onScroll = () => {
      const mid = stage.getBoundingClientRect().top + stage.clientHeight / 3;
      let current = 0;
      (engine.current?.pages || []).forEach((p, i) => {
        if (p.getBoundingClientRect().top <= mid) current = i;
      });
      setPage(current);
    };
    stage.addEventListener('scroll', onScroll, { passive: true });
    return () => stage.removeEventListener('scroll', onScroll);
  }, [isSlides, ready]);

  const goTo = useCallback(
    (i) => {
      if (!engine.current || i < 0 || i >= total) return;
      engine.current.goTo(i);
      setPage(i);
    },
    [total]
  );

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (!ready || e.target.closest('input, textarea, select')) return;
    const next = e.key === 'PageDown' || (isSlides && (e.key === 'ArrowRight' || e.key === 'ArrowDown' && e.altKey));
    const prev = e.key === 'PageUp' || (isSlides && (e.key === 'ArrowLeft' || e.key === 'ArrowUp' && e.altKey));
    if (next || prev) {
      e.preventDefault();
      goTo(page + (next ? 1 : -1));
    }
  };

  const zoomBy = (d) => {
    setAutoFit(false);
    setZoom((z) => Math.min(2, Math.max(0.3, Math.round((z + d) * 10) / 10)));
  };
  const full = size === 'full';

  return (
    <section
      ref={panelRef}
      className="viewer"
      data-size={size}
      role="dialog"
      aria-modal={full}
      aria-labelledby="viewer-title"
      onKeyDown={onKeyDown}
    >
      <header className="viewer-bar">
        <div className="viewer-row">
          <div className="viewer-title">
            <span className={`file-badge ${doc.type}`} aria-hidden="true">{doc.type.toUpperCase()}</span>
            <div>
              <h2 id="viewer-title">{doc.title}</h2>
              <p className="viewer-sub">{doc.meta}</p>
            </div>
          </div>
          <div className="viewer-group">
            <button
              type="button"
              className="vbtn"
              onClick={() => setSize(full ? 'half' : 'full')}
              aria-label={full ? 'Restore to half screen' : 'Expand to full screen'}
              title={full ? 'Restore to half screen' : 'Expand to full screen'}
            >
              {full ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
              <span className="hide-narrow">{full ? 'Restore' : 'Expand'}</span>
            </button>
            <button type="button" className="vbtn vbtn-close" onClick={onClose} aria-label="Close viewer" title="Close (Esc)">
              <X size={19} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="viewer-row viewer-tools" role="toolbar" aria-label="Document controls">
          <div className="viewer-group">
            <button type="button" className="vbtn" onClick={() => goTo(page - 1)} disabled={!ready || page === 0} aria-label={`Previous ${unit.toLowerCase()}`}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <label className="viewer-page">
              <span className="sr-only">{unit} number</span>
              <input
                type="number"
                min={1}
                max={total || 1}
                value={ready ? page + 1 : ''}
                disabled={!ready}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (n >= 1 && n <= total) goTo(n - 1);
                }}
              />
              <span aria-hidden="true">of {total || '–'}</span>
            </label>
            <button type="button" className="vbtn" onClick={() => goTo(page + 1)} disabled={!ready || page >= total - 1} aria-label={`Next ${unit.toLowerCase()}`}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          {!isSlides && (
            <div className="viewer-group">
              <button type="button" className="vbtn" onClick={() => zoomBy(-0.1)} disabled={!ready} aria-label="Zoom out">
                <ZoomOut size={17} aria-hidden="true" />
              </button>
              <span className="viewer-zoom" aria-live="polite">{Math.round(zoom * 100)}%</span>
              <button type="button" className="vbtn" onClick={() => zoomBy(0.1)} disabled={!ready} aria-label="Zoom in">
                <ZoomIn size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="vbtn hide-xs"
                onClick={() => setAutoFit(true)}
                disabled={!ready || autoFit}
                aria-label="Fit to width"
                title="Fit to width"
              >
                <MoveHorizontal size={17} aria-hidden="true" />
              </button>
            </div>
          )}

          <a className="vbtn vbtn-text" href={asset(doc.file)} download={doc.download}>
            <Download size={17} aria-hidden="true" />
            <span>Download</span>
            <span className="sr-only"> {doc.title}</span>
          </a>
        </div>
      </header>

      <p className="sr-only" aria-live="polite">
        {ready ? `${unit} ${page + 1} of ${total}` : status === 'loading' ? 'Loading document' : ''}
      </p>

      <div ref={stageRef} className={`viewer-stage ${isSlides ? 'is-slides' : 'is-doc'}`}>
        {status === 'loading' && (
          <div className="viewer-msg">
            <span className="spinner" aria-hidden="true" />
            Loading {isSlides ? 'presentation' : 'report'}…
          </div>
        )}
        {status === 'error' && (
          <div className="viewer-msg">
            <p>This document can't be shown here.</p>
            <a className="sbtn sbtn-primary" href={asset(doc.file)} download={doc.download}>
              Download it instead
            </a>
          </div>
        )}
        <div ref={hostRef} className="viewer-host" style={isSlides ? undefined : { zoom }} hidden={status === 'error'} />
      </div>

      {isSlides && ready && (
        <div className="viewer-dots">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={i === page ? 'on' : ''}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
