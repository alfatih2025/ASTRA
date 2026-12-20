import {
  BookOpen,
  Compass,
  Info,
  LayoutDashboard,
  Orbit,
  Radio,
  Sun,
  X,
} from 'lucide-react';
import type { ModuleId } from '../../types/simulation';
import { AstraLogo } from '../common/AstraLogo';

export interface NavItem {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Ringkasan', shortLabel: 'Ringkasan', icon: LayoutDashboard },
  {
    id: 'exoplanets',
    label: 'Penjelajah Eksoplanet',
    shortLabel: 'Eksoplanet',
    icon: Compass,
  },
  { id: 'transit', label: 'Lab Transit', shortLabel: 'Transit', icon: Sun },
  { id: 'gravity', label: 'Lab Gravitasi', shortLabel: 'Gravitasi', icon: Orbit },
  { id: 'spectrum', label: 'Spektrum Bintang', shortLabel: 'Spektrum', icon: Radio },
  { id: 'library', label: 'Pustaka Sains', shortLabel: 'Pustaka', icon: BookOpen },
  { id: 'about', label: 'Tentang ASTRA', shortLabel: 'Tentang', icon: Info },
];

interface SidebarProps {
  activeModule: ModuleId;
  onSelect: (id: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ activeModule, onSelect, mobileOpen, onCloseMobile }: SidebarProps) {
  const handleSelect = (id: ModuleId) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Backdrop overlay on mobile drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-[#070B18]/80 lg:hidden"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      ) : null}

      <aside
        aria-label="Navigasi utama ASTRA"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[rgba(148,179,255,0.14)] bg-[#0D1426] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[rgba(148,179,255,0.14)] px-5">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D9FF] rounded-md"
          >
            <AstraLogo size={26} />
            <span className="text-lg font-bold tracking-[0.12em] text-[#F3F6FF] whitespace-nowrap">
              ASTRA
            </span>
          </button>
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={onCloseMobile}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9BAAC4] hover:bg-[#111C32] hover:text-[#F3F6FF] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 astra-scroll" aria-label="Modul ASTRA">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D9FF] ${
                      isActive
                        ? 'bg-[#42D9FF]/12 text-[#42D9FF]'
                        : 'text-[#9BAAC4] hover:bg-[#111C32] hover:text-[#F3F6FF]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#42D9FF]' : 'text-[#9BAAC4]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-[rgba(148,179,255,0.14)] px-5 py-4">
          <p className="text-xs leading-relaxed text-[#9BAAC4]">
            Sumber data eksoplanet:{' '}
            <a
              href="https://exoplanetarchive.ipac.caltech.edu/"
              target="_blank"
              rel="noreferrer"
              className="text-[#42D9FF] hover:underline"
            >
              NASA Exoplanet Archive
            </a>
          </p>
        </div>
      </aside>
    </>
  );
}
