import { useEffect, useRef } from 'react';

interface GravityCanvasProps {
  stellarMassSolar: number;
  orbitalRadiusAU: number;
  angularVelocityRadPerDay: number;
  speed: number;
  isPlaying: boolean;
  showTrail: boolean;
  orbitalVelocityKms: number;
  resetToken: number;
}

const DAYS_PER_SECOND_AT_1X = 45;

export function GravityCanvas({
  stellarMassSolar,
  orbitalRadiusAU,
  angularVelocityRadPerDay,
  speed,
  isPlaying,
  showTrail,
  orbitalVelocityKms,
  resetToken,
}: GravityCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef(0.7);

  // Store latest reactive parameters in refs so the rAF loop runs smoothly
  // without causing 60Hz React re-renders of the entire GravityLab page.
  const paramsRef = useRef({
    stellarMassSolar,
    orbitalRadiusAU,
    angularVelocityRadPerDay,
    speed,
    isPlaying,
    showTrail,
    orbitalVelocityKms,
  });

  paramsRef.current = {
    stellarMassSolar,
    orbitalRadiusAU,
    angularVelocityRadPerDay,
    speed,
    isPlaying,
    showTrail,
    orbitalVelocityKms,
  };

  useEffect(() => {
    angleRef.current = 0.7;
  }, [resetToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const draw = () => {
      const p = paramsRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 640;
      const height = canvas.clientHeight || 360;

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Space background
      ctx.fillStyle = '#091022';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const maxDrawR = Math.min(width, height) * 0.41;

      // Polar reference rings
      ctx.strokeStyle = 'rgba(148, 179, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let f = 0.25; f <= 1; f += 0.25) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxDrawR * f, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crosshair axes
      ctx.beginPath();
      ctx.moveTo(cx - maxDrawR - 14, cy);
      ctx.lineTo(cx + maxDrawR + 14, cy);
      ctx.moveTo(cx, cy - maxDrawR - 14);
      ctx.lineTo(cx, cy + maxDrawR + 14);
      ctx.stroke();

      // Square-root compressed orbital radius
      const minAu = 0.1;
      const maxAu = 10;
      const normalizedR =
        (Math.sqrt(p.orbitalRadiusAU) - Math.sqrt(minAu)) /
        (Math.sqrt(maxAu) - Math.sqrt(minAu));
      const orbitR = Math.max(46, Math.min(maxDrawR, 46 + normalizedR * (maxDrawR - 46)));

      // Reference 1 AU circle
      const oneAuNorm =
        (Math.sqrt(1) - Math.sqrt(minAu)) / (Math.sqrt(maxAu) - Math.sqrt(minAu));
      const oneAuR = 46 + oneAuNorm * (maxDrawR - 46);
      ctx.strokeStyle = 'rgba(155, 170, 196, 0.22)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, oneAuR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(155, 170, 196, 0.65)';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('1,0 AU (ref)', cx + oneAuR * 0.72 + 4, cy - oneAuR * 0.72 - 2);

      // Active circular orbit trajectory
      ctx.strokeStyle = 'rgba(66, 217, 255, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      const angleRad = angleRef.current;
      const px = cx + Math.cos(angleRad) * orbitR;
      const py = cy - Math.sin(angleRad) * orbitR;

      // Optional orbit trail
      if (p.showTrail) {
        const trailSpan = 1.25;
        const steps = 28;
        for (let i = 1; i <= steps; i++) {
          const a0 = angleRad - ((i - 1) / steps) * trailSpan;
          const a1 = angleRad - (i / steps) * trailSpan;
          const alpha = (1 - i / steps) * 0.72;
          ctx.strokeStyle = `rgba(66, 217, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2.6 * (1 - i / (steps + 8));
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a0) * orbitR, cy - Math.sin(a0) * orbitR);
          ctx.lineTo(cx + Math.cos(a1) * orbitR, cy - Math.sin(a1) * orbitR);
          ctx.stroke();
        }
      }

      // Gravitational radial line
      ctx.strokeStyle = 'rgba(145, 119, 255, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);

      // Central star
      const starR = Math.max(12, Math.min(28, 15 * Math.cbrt(p.stellarMassSolar)));
      const starGlow = ctx.createRadialGradient(cx, cy, starR * 0.5, cx, cy, starR * 2.4);
      starGlow.addColorStop(
        0,
        p.stellarMassSolar > 2 ? 'rgba(165, 216, 255, 0.7)' : 'rgba(255, 216, 145, 0.65)'
      );
      starGlow.addColorStop(0.5, 'rgba(66, 217, 255, 0.14)');
      starGlow.addColorStop(1, 'rgba(9, 16, 34, 0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, starR * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle =
        p.stellarMassSolar > 2 ? '#CFE9FF' : p.stellarMassSolar < 0.6 ? '#FFAA7A' : '#FFE0A3';
      ctx.beginPath();
      ctx.arc(cx, cy, starR, 0, Math.PI * 2);
      ctx.fill();

      // Tangent velocity vector arrow
      const arrowLen = Math.max(20, Math.min(54, p.orbitalVelocityKms * 0.9));
      const tx = -Math.sin(angleRad);
      const ty = -Math.cos(angleRad);
      const ax = px + tx * arrowLen;
      const ay = py + ty * arrowLen;

      ctx.strokeStyle = '#9177FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(ax, ay);
      ctx.stroke();

      const headLen = 7;
      const vAngle = Math.atan2(ty, tx);
      ctx.fillStyle = '#9177FF';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - headLen * Math.cos(vAngle - 0.5), ay - headLen * Math.sin(vAngle - 0.5));
      ctx.lineTo(ax - headLen * Math.cos(vAngle + 0.5), ay - headLen * Math.sin(vAngle + 0.5));
      ctx.closePath();
      ctx.fill();

      // Orbiting planet
      ctx.fillStyle = '#42D9FF';
      ctx.beginPath();
      ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#070B18';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Legend overlay
      ctx.fillStyle = 'rgba(243, 246, 255, 0.85)';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`M = ${p.stellarMassSolar.toFixed(2).replace('.', ',')} M☉`, 14, 22);
      ctx.fillText(`r = ${p.orbitalRadiusAU.toFixed(2).replace('.', ',')} AU`, 14, 38);
      ctx.fillStyle = '#9177FF';
      ctx.fillText(
        `v = ${p.orbitalVelocityKms.toFixed(2).replace('.', ',')} km/s (vektor tangen)`,
        14,
        height - 14
      );
      ctx.fillStyle = 'rgba(155, 170, 196, 0.72)';
      ctx.textAlign = 'right';
      ctx.fillText('Arah orbit: berlawanan jarum jam', width - 14, height - 14);

      ctx.restore();
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const p = paramsRef.current;
      if (p.isPlaying) {
        angleRef.current =
          (angleRef.current + p.angularVelocityRadPerDay * DAYS_PER_SECOND_AT_1X * p.speed * dt) %
          (Math.PI * 2);
      }

      draw();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="gravity-canvas"
      className="h-[320px] w-full rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#091022] sm:h-[380px]"
      aria-label={`Simulasi orbit melingkar dengan massa bintang ${stellarMassSolar.toFixed(2)} massa Matahari dan radius ${orbitalRadiusAU.toFixed(2)} AU`}
    />
  );
}
