import { useEffect, useRef } from 'react';
import { calculateNormalizedFlux } from '../../utils/physics/transitCalculations';

interface TransitCanvasProps {
  radiusRatio: number;
  impactParameter: number;
  phase: number;
}

export function TransitCanvas({ radiusRatio, impactParameter, phase }: TransitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 280;

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Background deep navy canvas
    ctx.fillStyle = '#091022';
    ctx.fillRect(0, 0, width, height);

    // Subtle background reference stars (deterministic)
    for (let i = 0; i < 42; i++) {
      const sx = ((Math.sin(i * 31.7) * 43758.5) % 1 + 1) % 1;
      const sy = ((Math.sin(i * 91.3) * 19843.2) % 1 + 1) % 1;
      ctx.fillStyle = `rgba(243, 246, 255, ${0.15 + (i % 5) * 0.08})`;
      ctx.beginPath();
      ctx.arc(sx * width, sy * height, i % 6 === 0 ? 1.3 : 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = width / 2;
    const cy = height / 2;
    const starR = Math.min(width * 0.23, height * 0.36);
    const planetR = starR * radiusRatio;

    const fluxInfo = calculateNormalizedFlux(radiusRatio, impactParameter, phase);
    const chordY = cy - impactParameter * starR;
    const planetX = cx + phase * starR;

    // Subtle equatorial & coordinate axes
    ctx.strokeStyle = 'rgba(148, 179, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx - starR * 1.65, cy);
    ctx.lineTo(cx + starR * 1.65, cy);
    ctx.moveTo(cx, cy - starR * 1.25);
    ctx.lineTo(cx, cy + starR * 1.25);
    ctx.stroke();

    // Transit chord path
    ctx.strokeStyle = 'rgba(145, 119, 255, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx - starR * 1.6, chordY);
    ctx.lineTo(cx + starR * 1.6, chordY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft outer corona glow around star
    const corona = ctx.createRadialGradient(cx, cy, starR * 0.88, cx, cy, starR * 1.48);
    corona.addColorStop(0, 'rgba(255, 212, 140, 0.38)');
    corona.addColorStop(0.55, 'rgba(66, 217, 255, 0.08)');
    corona.addColorStop(1, 'rgba(9, 16, 34, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, starR * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Uniform luminous stellar disk (matches stated assumption: no limb darkening)
    ctx.fillStyle = '#FFE3A8';
    ctx.beginPath();
    ctx.arc(cx, cy, starR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp stellar limb outline
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, starR, 0, Math.PI * 2);
    ctx.stroke();

    // Impact parameter annotation arrow (b)
    if (impactParameter > 0.05) {
      ctx.strokeStyle = '#9177FF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, chordY);
      ctx.stroke();

      ctx.fillStyle = '#070B18';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText(`b = ${impactParameter.toFixed(2)}`, cx + 6, (cy + chordY) / 2 + 4);
    }

    // Transiting exoplanet dark disk
    ctx.fillStyle = '#0B1120';
    ctx.beginPath();
    ctx.arc(planetX, chordY, Math.max(2.5, planetR), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#42D9FF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(planetX, chordY, Math.max(2.5, planetR), 0, Math.PI * 2);
    ctx.stroke();

    // Direction arrow on chord
    ctx.fillStyle = 'rgba(155, 170, 196, 0.85)';
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Fluks: ${fluxInfo.flux.toFixed(5)}`, 14, 22);
    ctx.textAlign = 'right';
    ctx.fillText(`Fase x/R*: ${phase >= 0 ? '+' : ''}${phase.toFixed(2)}`, width - 14, 22);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(155, 170, 196, 0.72)';
    ctx.fillText('Arah gerak planet →', 14, height - 14);

    ctx.restore();
  }, [radiusRatio, impactParameter, phase]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="transit-canvas"
      className="h-[260px] w-full rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#091022] sm:h-[290px]"
      aria-label={`Simulasi visual transit eksoplanet dengan rasio radius ${radiusRatio.toFixed(3)} dan parameter impak ${impactParameter.toFixed(2)}`}
    />
  );
}
