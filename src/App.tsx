import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ABOUT_DATA,
  EXPERIENCE,
  MORE_WORK,
  PLATES,
  SCENES,
} from './data/portfolio';
import { WebGLCanvas } from './components/WebGLCanvas';
import { RightRail } from './components/RightRail';
import { MobileNav } from './components/MobileNav';
import type { EngineTelemetry, ParticleEngine } from './webgl/ParticleEngine';

const CONTACT_EMAIL = 'stackedasif@gmail.com';
const CONTACT_PHONE = '+91 8528858930';

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const engineRef = useRef<ParticleEngine | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [activeKey, setActiveKey] = useState<string>('noise');
  const [isEditorial, setIsEditorial] = useState(false);
  const [telemetry, setTelemetry] = useState<EngineTelemetry>({ fps: 60, sphereCount: 560 });
  const [transferKb, setTransferKb] = useState(184);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEngineReady = useCallback((engine: ParticleEngine | null) => {
    engineRef.current = engine;
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Measure initial transfer size
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const totalBytes = entries.reduce((sum, e) => sum + (e.transferSize || 0), 0);
      if (totalBytes > 0) {
        setTransferKb(Math.max(120, Math.round(totalBytes / 1024)));
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Scroll choreography & active section detection (zero continuous React state updates)
  useEffect(() => {
    const sectionIds = ['about', 'work', ...PLATES.map((p) => p.id), 'index', 'rec', 'xp', 'contact'];
    let lastScene = -1;
    let lastKey = '';
    let lastEditorial = false;

    const onScroll = () => {
      const vh = window.innerHeight || 1;
      const y = window.scrollY;
      const progress = Math.min(y / vh, 4.5);
      engineRef.current?.setScrollProgress(progress);

      const filmEl = document.getElementById('film');
      const filmBottom = filmEl ? filmEl.getBoundingClientRect().bottom : 0;
      const inEditorial = filmBottom <= vh * 0.55;
      if (inEditorial !== lastEditorial) {
        lastEditorial = inEditorial;
        setIsEditorial(inEditorial);
      }

      if (!inEditorial) {
        const idx = Math.min(3, Math.max(0, Math.round(y / vh)));
        if (idx !== lastScene) {
          lastScene = idx;
          setSceneIndex(idx);
        }
        const key = SCENES[idx].id;
        if (key !== lastKey) {
          lastKey = key;
          setActiveKey(key);
        }
      } else {
        if (lastScene !== 3) {
          lastScene = 3;
          setSceneIndex(3);
        }
        let current = 'about';
        const anchor = vh * 0.38;
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= anchor) {
              current = id;
            }
          }
        }
        if (current !== lastKey) {
          lastKey = current;
          setActiveKey(current);
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global cursor spotlight & WebGL mouse coordinates (zero React re-renders)
  useEffect(() => {
    let rafPending = false;
    let latestX = 0;
    let latestY = 0;

    const onPointerMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        const root = document.documentElement;
        root.style.setProperty('--gx', `${latestX}px`);
        root.style.setProperty('--gy', `${latestY}px`);

        const nx = (latestX / (window.innerWidth || 1)) * 2 - 1;
        const ny = -((latestY / (window.innerHeight || 1)) * 2 - 1);
        engineRef.current?.setMouseNormalized(nx, ny);
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const jumpToScene = useCallback((idx: number) => {
    const targetY = idx * window.innerHeight;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const jumpToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.15, offset: -72 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, []);

  const handleTelemetry = useCallback((data: EngineTelemetry) => {
    setTelemetry(data);
  }, []);

  const activeScene = SCENES[sceneIndex] || SCENES[0];
  const nextScene = SCENES[sceneIndex + 1];

  return (
    <>
      <WebGLCanvas
        onEngineReady={handleEngineReady}
        onTelemetry={handleTelemetry}
      />

      <div id="veil" style={{ opacity: isEditorial ? 0.9 : 0 }} aria-hidden="true" />
      <div id="lamp" aria-hidden="true" />

      <header className="site-header">
        <a
          href="#film"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            jumpToScene(0);
          }}
        >
          ASIF ANSARI — FULL-STACK DEVELOPER
        </a>

        <button
          id="bar"
          type="button"
          aria-label="Open navigation menu"
          onClick={() => setMobileOpen(true)}
        >
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
            <line x1="0" y1="2" x2="16" y2="2" stroke="#ecebe6" strokeWidth="1.2" />
            <line x1="0" y1="8" x2="16" y2="8" stroke="#ecebe6" strokeWidth="1.2" />
          </svg>
        </button>
      </header>

      <RightRail
        activeKey={activeKey}
        onJumpScene={jumpToScene}
        onJumpSection={jumpToSection}
      />

      <MobileNav
        sceneIndex={sceneIndex}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onJumpScene={jumpToScene}
        onJumpSection={jumpToSection}
      />

      {/* 4-Act Interactive WebGL Film Stage */}
      <section id="film" aria-label="Interactive 3D Introduction">
        <div className="film-sticky">
          <div id="titles" key={activeScene.id}>
            <h1 className="ttl" data-lit="">
              <span className="ttl-line">
                <span>{activeScene.titleLines[0]}</span>
              </span>
              <span className="ttl-line">
                <span>{activeScene.titleLines[1]}</span>
              </span>
            </h1>
          </div>

          <div id="notes">
            <div className="mono note-label">
              {activeScene.num} {activeScene.label}
            </div>
            <p className="note-lead">{activeScene.lead}</p>

            {activeScene.bullets.length > 0 && (
              <ul className="note-list">
                {activeScene.bullets.map((b, i) => (
                  <li key={i}>
                    {b.bold && <b>{b.bold}</b>}
                    {b.text}
                  </li>
                ))}
              </ul>
            )}

            <div className="mono note-meta">{activeScene.meta}</div>
          </div>

          <div
            id="scroll-cue"
            role="button"
            tabIndex={0}
            aria-label="Scroll to next scene"
            onClick={() => (nextScene ? jumpToScene(sceneIndex + 1) : jumpToSection('about'))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                if (nextScene) jumpToScene(sceneIndex + 1);
                else jumpToSection('about');
              }
            }}
          >
            <span className="mono">SCROLL</span>
            <span className="scroll-line" />
          </div>

          <div id="film-mobile-controls">
            <button
              type="button"
              className="mobile-btn-circle"
              aria-label="Previous scene"
              disabled={sceneIndex === 0}
              style={{ opacity: sceneIndex === 0 ? 0.35 : 1 }}
              onClick={() => jumpToScene(Math.max(0, sceneIndex - 1))}
            >
              ‹
            </button>

            <button
              type="button"
              className="mobile-btn-pill mono"
              onClick={() => (nextScene ? jumpToScene(sceneIndex + 1) : jumpToSection('about'))}
            >
              {nextScene ? `• NEXT — ${nextScene.label.toUpperCase()} ›` : '• EXPLORE WORK ›'}
            </button>
          </div>
        </div>
      </section>

      {/* Editorial Page */}
      <main id="page">
        {/* 5. About */}
        <section id="about" className="grid-section" aria-labelledby="about-heading">
          <div className="section-head">
            <span id="about-heading" className="mono">
              ABOUT
            </span>
            <span className="mono">01 — OVERVIEW</span>
          </div>

          <p className="about-big" data-lit="">
            {ABOUT_DATA.statement}
          </p>

          <div className="facts">
            {ABOUT_DATA.facts.map((fact) => (
              <div key={fact.label} className="fact-cell">
                <span className="mono">{fact.label}</span>
                <div className="fact-val">{fact.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Selected Work */}
        <section id="work" className="grid-section" aria-labelledby="work-heading">
          <div className="section-head">
            <span id="work-heading" className="mono">
              SELECTED WORK
            </span>
            <span className="mono">05 PLATES</span>
          </div>

          {PLATES.map((plate) => (
            <article key={plate.id} id={plate.id} className="plate">
              <div className="plate-callouts">
                {plate.callouts.map((c, idx) => (
                  <div key={c.title} className="callout-item">
                    <h4 className="mono">
                      <span style={{ opacity: 0.5, marginRight: 6 }}>0{idx + 1}</span>
                      {c.title}
                    </h4>
                    <p>{c.body}</p>
                  </div>
                ))}
              </div>

              <div className="plate-media">
                <div className="media-frame">
                  {plate.isLiveTelemetry ? (
                    <div className="live-plate-canvas">
                      <div>
                        <span className="mono">REAL-TIME WEBGL ENGINE</span>
                        <p className="note-lead" style={{ marginTop: 12, maxWidth: 420 }}>
                          Four custom GLSL scenes — instanced ray-sphere glass particles, organic
                          liquid refraction, wave caustics, and a bioluminescent spline.
                        </p>
                      </div>
                      <div className="live-plate-stats">
                        <div>
                          <span className="mono">SPHERES</span>
                          <div className="live-stat-num">{telemetry.sphereCount}</div>
                        </div>
                        <div>
                          <span className="mono">FRAME RATE</span>
                          <div className="live-stat-num">{telemetry.fps} fps</div>
                        </div>
                        <div>
                          <span className="mono">SCENES</span>
                          <div className="live-stat-num">04</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img src={plate.image} alt={`${plate.title} showcase`} loading="lazy" />
                  )}

                  {plate.callouts.map((c, idx) => (
                    <div key={c.title}>
                      <span
                        className="pin-dot"
                        style={{ left: `${c.targetX}%`, top: `${c.targetY}%` }}
                      />
                      <span
                        className="pin-badge mono"
                        style={{ left: `${c.targetX}%`, top: `${c.targetY}%` }}
                      >
                        {idx + 1}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="media-caption-row">
                  <span className="mono">{plate.figCaption}</span>
                  {plate.linkHref && (
                    <a
                      href={plate.linkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono plate-live-link"
                    >
                      {plate.linkLabel || 'OPEN LIVE SITE ↗'}
                    </a>
                  )}
                </div>
              </div>

              <div className="plate-info">
                <div className="plate-top">
                  <span className="mono">{plate.num}</span>
                  <span className="mono">{plate.year}</span>
                </div>

                <h3 className="plate-title" data-lit="">
                  {plate.title}
                </h3>

                <div className="mono plate-meta">{plate.meta}</div>

                <p className="plate-lead">{plate.lead}</p>

                <details className="plate-details">
                  <summary className="mono">
                    <span>ROLE · SCOPE · STACK</span>
                    <span className="plus-icon">+</span>
                  </summary>
                  <div className="details-body">
                    <div className="details-row">
                      <span className="mono">ROLE</span>
                      <p>{plate.details.role}</p>
                    </div>
                    <div className="details-row">
                      <span className="mono">SCOPE</span>
                      <p>{plate.details.scope}</p>
                    </div>
                    <div className="details-row">
                      <span className="mono">STACK</span>
                      <p>{plate.details.stack}</p>
                    </div>
                  </div>
                </details>
              </div>
            </article>
          ))}
        </section>

        {/* 7. More Work */}
        <section id="index" className="grid-section" aria-labelledby="index-heading">
          <div className="section-head">
            <span id="index-heading" className="mono">
              MORE WORK
            </span>
            <span className="mono">04 MODULES · OPEN A ROW</span>
          </div>

          <div className="index-list">
            {MORE_WORK.map((item) => (
              <details key={item.title} className="index-row">
                <summary>
                  <span className="mono">{item.year}</span>
                  <span className="index-title">{item.title}</span>
                  <span className="mono index-role">{item.role}</span>
                  <span className="index-summary">{item.summary}</span>
                  <span className="plus-icon mono">+</span>
                </summary>
                <div className="index-expand">{item.detail}</div>
              </details>
            ))}
          </div>
        </section>

        {/* 8. Recognition */}
        <section id="rec" className="grid-section" aria-labelledby="rec-heading">
          <div className="section-head">
            <span id="rec-heading" className="mono">
              RECOGNITION
            </span>
            <span className="mono">STATUS</span>
          </div>

          <div className="rec-list">
            <div className="rec-row">
              <span className="rec-name">Shipping First</span>
              <span className="rec-desc">
                Focused on real-world full-stack execution across MERN &amp; Next.js builds rather
                than award submissions.
              </span>
              <span className="mono rec-year">2025 — 26</span>
            </div>
          </div>
        </section>

        {/* 9. Experience */}
        <section id="xp" className="grid-section" aria-labelledby="xp-heading">
          <div className="section-head">
            <span id="xp-heading" className="mono">
              EXPERIENCE
            </span>
            <span className="mono">TIMELINE</span>
          </div>

          <div className="xp-list">
            {EXPERIENCE.map((row) => (
              <div key={row.company} className="xp-row">
                <span className="mono">{row.period}</span>
                <span className="xp-company">{row.company}</span>
                <span className="mono">{row.role}</span>
                <span className="xp-summary">{row.summary}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 10. How This Page Is Made */}
        <section id="made" className="grid-section" aria-labelledby="made-heading">
          <div className="section-head">
            <span id="made-heading" className="mono">
              HOW THIS PAGE IS MADE
            </span>
            <span className="mono">LIVE TELEMETRY</span>
          </div>

          <div className="made-grid">
            <div className="made-cell">
              <span className="mono">WEBGL SCENES</span>
              <div className="made-val">4</div>
              <p className="made-desc">
                Custom GLSL shaders for glass particles, liquid refraction, caustics, and living
                filaments.
              </p>
            </div>
            <div className="made-cell">
              <span className="mono">FRAME RATE, THIS DEVICE</span>
              <div className="made-val">{telemetry.fps} fps</div>
              <p className="made-desc">Measured live in your browser right now.</p>
            </div>
            <div className="made-cell">
              <span className="mono">GLASS SPHERES SIMULATED</span>
              <div className="made-val">{telemetry.sphereCount}</div>
              <p className="made-desc">
                Instanced ray-sphere rendering with adaptive device quality.
              </p>
            </div>
            <div className="made-cell">
              <span className="mono">RESOURCE TRANSFER</span>
              <div className="made-val">{transferKb} KB</div>
              <p className="made-desc">
                Measured transfer with lazy-loaded project showcase plates.
              </p>
            </div>
          </div>
        </section>

        {/* 11. Contact & 12. Footer */}
        <section id="contact" className="grid-section" aria-labelledby="contact-heading">
          <div className="section-head">
            <span id="contact-heading" className="mono">
              CONTACT
            </span>
            <span className="mono">OPEN TO OPPORTUNITIES</span>
          </div>

          <a href={`mailto:${CONTACT_EMAIL}`} className="contact-mail" data-lit="">
            stackedasif
            <br />
            @gmail.com
          </a>

          <footer className="contact-bar">
            <div className="contact-actions">
              <button type="button" className="mono" onClick={handleCopyEmail}>
                {copied ? 'COPIED TO CLIPBOARD' : 'COPY EMAIL'}
              </button>
              <a href="tel:+918528858930" className="mono">
                {CONTACT_PHONE}
              </a>
              <a
                href="https://instagram.com/stackasif"
                target="_blank"
                rel="noopener noreferrer"
                className="mono social-link"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>stackasif</span>
              </a>
              <a
                href="https://github.com/stackasif"
                target="_blank"
                rel="noopener noreferrer"
                className="mono social-link"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
                <span>stackasif</span>
              </a>
            </div>
            <span className="mono">© 2026 ASIF ANSARI</span>
          </footer>
        </section>
      </main>
    </>
  );
}

export default App;
