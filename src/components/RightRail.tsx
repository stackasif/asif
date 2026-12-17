import { PLATES, SCENES } from '../data/portfolio';

interface RightRailProps {
  activeKey: string;
  onJumpScene: (index: number) => void;
  onJumpSection: (id: string) => void;
}

export function RightRail({ activeKey, onJumpScene, onJumpSection }: RightRailProps) {
  return (
    <nav id="rail" aria-label="Section navigation">
      <div className="rail-group">
        {SCENES.map((scene, idx) => (
          <button
            key={scene.id}
            type="button"
            className={`rail-item ${activeKey === scene.id ? 'is-active' : ''}`}
            onClick={() => onJumpScene(idx)}
          >
            <span>
              <span className="rail-num">{scene.num}</span>
              {scene.label}
            </span>
            <span className="tick" />
          </button>
        ))}
      </div>

      <div className="rail-group">
        <button
          type="button"
          className={`rail-item ${activeKey === 'about' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('about')}
        >
          <span>About</span>
          <span className="tick" />
        </button>

        <button
          type="button"
          className={`rail-item ${activeKey === 'work' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('work')}
        >
          <span>Work</span>
          <span className="tick" />
        </button>

        {PLATES.map((plate) => (
          <button
            key={plate.id}
            type="button"
            className={`rail-item is-sub ${activeKey === plate.id ? 'is-active' : ''}`}
            onClick={() => onJumpSection(plate.id)}
          >
            <span>{plate.shortTitle}</span>
            <span className="tick" />
          </button>
        ))}

        <button
          type="button"
          className={`rail-item ${activeKey === 'index' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('index')}
        >
          <span>More work</span>
          <span className="tick" />
        </button>

        <button
          type="button"
          className={`rail-item ${activeKey === 'rec' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('rec')}
        >
          <span>Recognition</span>
          <span className="tick" />
        </button>

        <button
          type="button"
          className={`rail-item ${activeKey === 'xp' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('xp')}
        >
          <span>Experience</span>
          <span className="tick" />
        </button>

        <button
          type="button"
          className={`rail-item ${activeKey === 'contact' ? 'is-active' : ''}`}
          onClick={() => onJumpSection('contact')}
        >
          <span>Contact</span>
          <span className="tick" />
        </button>
      </div>
    </nav>
  );
}
