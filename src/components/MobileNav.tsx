import { PLATES, SCENES } from '../data/portfolio';

interface MobileNavProps {
  sceneIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onJumpScene: (index: number) => void;
  onJumpSection: (id: string) => void;
}

export function MobileNav({
  sceneIndex,
  isOpen,
  onClose,
  onJumpScene,
  onJumpSection,
}: MobileNavProps) {
  return (
    <>
      <div id="prog" aria-hidden="true">
        {SCENES.map((s, idx) => (
          <div key={s.id} className={`prog-seg ${idx <= sceneIndex ? 'is-active' : ''}`} />
        ))}
      </div>

      <div id="sheet" className={isOpen ? 'is-open' : ''} aria-hidden={!isOpen}>
        <div className="sheet-top">
          <span className="mono">ASIF ANSARI — MENU</span>
          <button type="button" className="mobile-btn-circle" onClick={onClose} aria-label="Close menu">
            ✕
          </button>
        </div>

        <div className="sheet-list">
          <span className="mono" style={{ marginTop: 8 }}>
            FILM
          </span>
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className="sheet-link"
              onClick={() => {
                onClose();
                onJumpScene(idx);
              }}
            >
              <span>{s.label}</span>
              <span className="mono">{s.num}</span>
            </button>
          ))}

          <span className="mono" style={{ marginTop: 20 }}>
            INDEX
          </span>
          <button
            type="button"
            className="sheet-link"
            onClick={() => {
              onClose();
              onJumpSection('about');
            }}
          >
            <span>About</span>
          </button>
          {PLATES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="sheet-link"
              onClick={() => {
                onClose();
                onJumpSection(p.id);
              }}
            >
              <span>{p.shortTitle}</span>
              <span className="mono">{p.num}</span>
            </button>
          ))}
          <button
            type="button"
            className="sheet-link"
            onClick={() => {
              onClose();
              onJumpSection('index');
            }}
          >
            <span>More Work</span>
          </button>
          <button
            type="button"
            className="sheet-link"
            onClick={() => {
              onClose();
              onJumpSection('rec');
            }}
          >
            <span>Recognition</span>
          </button>
          <button
            type="button"
            className="sheet-link"
            onClick={() => {
              onClose();
              onJumpSection('xp');
            }}
          >
            <span>Experience</span>
          </button>
          <button
            type="button"
            className="sheet-link"
            onClick={() => {
              onClose();
              onJumpSection('contact');
            }}
          >
            <span>Contact</span>
          </button>
        </div>
      </div>
    </>
  );
}
