import { ExternalLink, RefreshCw, AlertTriangle, Radio } from 'lucide-react';
import type { SolarSystemLiveResponse } from '../../types/solarSystem';
import { formatDateTimeId, formatNumber } from '../../utils/format';
import { SOLAR_SYSTEM_PLANETS } from '../../utils/solarSystemData';

interface LiveSolarSystemTableProps {
  data: SolarSystemLiveResponse | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function LiveSolarSystemTable({
  data,
  isLoading,
  error,
  onRefresh,
}: LiveSolarSystemTableProps) {
  return (
    <section
      aria-labelledby="live-solar-heading"
      data-testid="live-solar-system-panel"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-[#42D9FF]" aria-hidden="true" />
            <h2 id="live-solar-heading" className="text-xl font-semibold text-[#F3F6FF]">
              Posisi Planet Tata Surya Saat Ini
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#9BAAC4]">
            {isLoading
              ? 'Mengambil vektor posisi heliosentris dari NASA JPL Horizons API...'
              : data
                ? `${data.sourceLabel} · Epoch ${formatDateTimeId(data.epochUtc)}${data.cached ? ' · Cache server' : ''}`
                : 'Data efemeris langsung NASA JPL Horizons belum tersedia saat ini.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#111C32] px-3.5 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Segarkan NASA JPL
          </button>
          <a
            href="https://ssd.jpl.nasa.gov/horizons/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(148,179,255,0.14)] bg-[#0D1426] px-3 py-2 text-xs text-[#9BAAC4] hover:text-[#42D9FF] transition-colors whitespace-nowrap"
          >
            JPL Horizons
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {error && !data && !isLoading ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            Efemeris langsung dari NASA JPL Horizons belum dapat dimuat ({error}). Visualisasi 3D
            tetap dapat diputar sebagai model konseptual.
          </span>
        </div>
      ) : null}

      {isLoading && !data ? (
        <div className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] px-6 py-8 text-center text-xs text-[#9BAAC4]">
          Menghubungi layanan NASA JPL Horizons untuk kedelapan planet...
        </div>
      ) : null}

      {data ? (
        <div className="overflow-hidden rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32]">
          <div className="overflow-x-auto astra-scroll">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="border-b border-[rgba(148,179,255,0.14)] bg-[#0D1426] text-[#9BAAC4]">
                <tr>
                  <th className="py-3 pl-4 pr-3 font-medium">Planet</th>
                  <th className="py-3 px-3 font-medium">ID NAIF</th>
                  <th className="py-3 px-3 font-medium text-right">Jarak dr Matahari (AU)</th>
                  <th className="py-3 px-3 font-medium text-right">Kecepatan Orbit (km/s)</th>
                  <th className="py-3 px-3 font-medium text-right">Bujur Ekliptika (°)</th>
                  <th className="py-3 pl-3 pr-4 font-medium text-right">Lintang Ekliptika (°)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(148,179,255,0.08)]">
                {data.planets.map((planet) => {
                  const spec = SOLAR_SYSTEM_PLANETS.find((s) => s.id === planet.id);
                  return (
                    <tr key={planet.id} className="hover:bg-[#0D1426]/65 transition-colors">
                      <td className="py-2.5 pl-4 pr-3 font-medium text-[#F3F6FF] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: spec?.color ?? '#42D9FF' }}
                            aria-hidden="true"
                          />
                          {planet.name}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#9BAAC4] whitespace-nowrap">
                        {planet.naifId}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                        {formatNumber(planet.distanceAu, 4)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#42D9FF] whitespace-nowrap">
                        {formatNumber(planet.speedKms, 2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F3F6FF] whitespace-nowrap">
                        {formatNumber(planet.eclipticLongitudeDeg, 2)}°
                      </td>
                      <td className="py-2.5 pl-3 pr-4 text-right font-mono tabular-nums text-[#9BAAC4] whitespace-nowrap">
                        {formatNumber(planet.eclipticLatitudeDeg, 2)}°
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-[rgba(148,179,255,0.1)] bg-[#0D1426] px-4 py-2.5 text-[11px] leading-relaxed text-[#9BAAC4]">
            Koordinat ekliptika heliosentris J2000 dari NASA JPL Horizons (1 AU ≈ 149,6 juta km).
            Untuk Galaksi Bima Sakti, belum tersedia data streaming posisi bintang secara langsung
            karena satu putaran Matahari mengelilingi pusat galaksi memakan waktu ~230 juta tahun.
          </p>
        </div>
      ) : null}
    </section>
  );
}
