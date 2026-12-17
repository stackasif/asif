import { useEffect, useRef } from 'react';
import { ParticleEngine, type EngineTelemetry } from '../webgl/ParticleEngine';

interface WebGLCanvasProps {
  onEngineReady: (engine: ParticleEngine | null) => void;
  onTelemetry: (data: EngineTelemetry) => void;
}

export function WebGLCanvas({ onEngineReady, onTelemetry }: WebGLCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const engine = new ParticleEngine(el, onTelemetry);
    onEngineReady(engine);

    return () => {
      onEngineReady(null);
      engine.dispose();
    };
  }, [onEngineReady, onTelemetry]);

  return <div id="canvas-wrap" ref={containerRef} aria-hidden="true" />;
}
