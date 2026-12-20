import { ExternalLink } from 'lucide-react';
import type { ModuleId } from '../types/simulation';

interface AboutProps {
  onNavigateModule: (module: ModuleId) => void;
}

export function About({ onNavigateModule }: AboutProps) {
  return (
    <div className="space-y-8">
      {/* Banner Header with generated observatory dome photo */}
      <section className="relative overflow-hidden rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426]">
        <div className="relative h-56 sm:h-64 w-full">
          <img
            src="/src/assets/images/astra_observatory_dome_1797743583877.jpg"
            alt="Kubah observatorium astronomi modern di bawah langit malam berbintang"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#070B18] via-[#070B18]/65 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
            <p className="text-xs font-medium text-[#42D9FF]">Tentang Platform</p>
            <h1 className="mt-1 text-2xl font-bold text-[#F3F6FF] sm:text-3xl">
              ASTRA — Advanced Space Theory &amp; Research Application
            </h1>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: '01. Astrofisika',
            desc: 'Menyajikan prinsip fisis di balik fenomena langit seperti fotometri transit, gravitasi orbital, dan radiasi termal bintang secara jernih dan akurat.',
          },
          {
            title: '02. Ilmu Komputasi',
            desc: 'Seluruh simulasi menggunakan persamaan matematika nyata (irisan lingkaran eksak, gravitasi Newtonian SI, dan fungsi Planck) tanpa kurva acak.',
          },
          {
            title: '03. Visualisasi Web',
            desc: 'Menggabungkan antarmuka observatorium modern, kanvas interaktif, grafik ilmiah, dan akses API NASA TAP yang responsif di desktop maupun ponsel.',
          },
        ].map((pillar) => (
          <div
            key={pillar.title}
            className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-5"
          >
            <h2 className="text-base font-semibold text-[#F3F6FF]">{pillar.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9BAAC4]">{pillar.desc}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-[#42D9FF]">Pembuat</p>
        <h2 className="mt-2 text-xl font-semibold text-[#F3F6FF]">
          Habibullah Naja Alfatih Wibowo
        </h2>
        <p className="mt-1 text-sm text-[#9BAAC4]">Software &amp; AIoT Developer</p>
      </section>

      {/* Scientific Integrity */}
      <section className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#0D1426] p-6 space-y-4">
        <h2 className="text-xl font-semibold text-[#F3F6FF]">Komitmen Integritas Ilmiah</h2>
        <ul className="grid gap-3 text-sm leading-relaxed text-[#9BAAC4] sm:grid-cols-2">
          <li>• Tidak memalsukan statistik astronomi langsung.</li>
          <li>• Memisahkan secara tegas dataset API langsung dan sampel demonstrasi.</li>
          <li>• Menampilkan nilai kosong sebagai “Tidak tersedia”, bukan angka nol.</li>
          <li>• Mencantumkan asumsi dan keterbatasan model di setiap laboratorium.</li>
          <li>• Menggunakan konstanta fisika CODATA dan satuan SI yang konsisten.</li>
          <li>• Menautkan sumber resmi NASA Exoplanet Archive secara transparan.</li>
        </ul>
      </section>

      {/* Data Attribution */}
      <section className="rounded-xl border border-[rgba(148,179,255,0.14)] bg-[#111C32] p-6 space-y-3">
        <h2 className="text-lg font-semibold text-[#F3F6FF]">Atribusi Sumber Data</h2>
        <p className="text-sm leading-relaxed text-[#9BAAC4]">
          Modul Penjelajah Eksoplanet mengambil data melalui layanan Table Access Protocol (TAP)
          resmi milik <strong className="text-[#F3F6FF]">NASA Exoplanet Archive</strong> yang
          dikelola oleh Caltech/IPAC atas nama NASA.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="https://exoplanetarchive.ipac.caltech.edu/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(66,217,255,0.35)] bg-[#0D1426] px-4 py-2 text-xs font-medium text-[#42D9FF] hover:bg-[#42D9FF]/10 transition-colors"
          >
            Kunjungi NASA Exoplanet Archive
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onNavigateModule('exoplanets')}
            className="rounded-lg border border-[rgba(148,179,255,0.2)] bg-[#0D1426] px-4 py-2 text-xs font-medium text-[#F3F6FF] hover:border-[#42D9FF]/50 transition-colors"
          >
            Buka Penjelajah Eksoplanet
          </button>
        </div>
        <p className="pt-2 text-xs text-[#9BAAC4]">
          Penafian: ASTRA dirancang sebagai perangkat eksplorasi edukatif dan bukan pengganti
          perangkat lunak analisis astronomi profesional untuk riset publikasi.
        </p>
      </section>
    </div>
  );
}
