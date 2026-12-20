export const AU_IN_KM = 149_597_870.7;
export const SECONDS_PER_DAY = 86_400;

export interface ParsedVectorState {
  epochLabel: string;
  xAu: number;
  yAu: number;
  zAu: number;
  vxAuPerDay: number;
  vyAuPerDay: number;
  vzAuPerDay: number;
  distanceAu: number;
  speedKms: number;
  eclipticLongitudeDeg: number;
  eclipticLatitudeDeg: number;
}

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function parseHorizonsVectorResult(rawResult: string): ParsedVectorState | null {
  if (!rawResult || typeof rawResult !== 'string') return null;

  const soeIdx = rawResult.indexOf('$$SOE');
  const eoeIdx = rawResult.indexOf('$$EOE');
  if (soeIdx === -1 || eoeIdx === -1 || eoeIdx <= soeIdx) return null;

  const block = rawResult.slice(soeIdx + 5, eoeIdx).trim();
  if (!block) return null;

  // Match vector lines for each epoch inside $$SOE...$$EOE and take the first valid entry
  const numPattern = '([+-]?\\d+(?:\\.\\d+)?(?:[Ee][+-]?\\d+)?)';
  const entryRegex = new RegExp(
    `\\d+\\.\\d+\\s*=\\s*A\\.D\\.\\s*([^\\r\\n]+?)\\s*TDB[\\s\\S]*?` +
      `X\\s*=\\s*${numPattern}\\s+Y\\s*=\\s*${numPattern}\\s+Z\\s*=\\s*${numPattern}[\\s\\S]*?` +
      `VX\\s*=\\s*${numPattern}\\s+VY\\s*=\\s*${numPattern}\\s+VZ\\s*=\\s*${numPattern}`,
    'g'
  );

  const match = entryRegex.exec(block);
  if (!match) return null;

  const epochLabel = match[1].trim();
  const xAu = Number(match[2]);
  const yAu = Number(match[3]);
  const zAu = Number(match[4]);
  const vxAuPerDay = Number(match[5]);
  const vyAuPerDay = Number(match[6]);
  const vzAuPerDay = Number(match[7]);

  if (
    !Number.isFinite(xAu) ||
    !Number.isFinite(yAu) ||
    !Number.isFinite(zAu) ||
    !Number.isFinite(vxAuPerDay) ||
    !Number.isFinite(vyAuPerDay) ||
    !Number.isFinite(vzAuPerDay)
  ) {
    return null;
  }

  const distanceAu = Math.hypot(xAu, yAu, zAu);
  const speedAuPerDay = Math.hypot(vxAuPerDay, vyAuPerDay, vzAuPerDay);
  const speedKms = (speedAuPerDay * AU_IN_KM) / SECONDS_PER_DAY;
  const eclipticLongitudeDeg = normalizeDegrees((Math.atan2(yAu, xAu) * 180) / Math.PI);
  const eclipticLatitudeDeg =
    distanceAu > 0 ? (Math.asin(Math.max(-1, Math.min(1, zAu / distanceAu))) * 180) / Math.PI : 0;

  return {
    epochLabel,
    xAu,
    yAu,
    zAu,
    vxAuPerDay,
    vyAuPerDay,
    vzAuPerDay,
    distanceAu,
    speedKms,
    eclipticLongitudeDeg,
    eclipticLatitudeDeg,
  };
}
