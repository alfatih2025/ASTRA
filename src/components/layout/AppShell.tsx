import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import type { ModuleId } from '../../types/simulation';
import { AstraLogo } from '../common/AstraLogo';
import { NAV_ITEMS, Sidebar } from '../navigation/Sidebar';

interface AppShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  children: React.ReactNode;
}

export function AppShell({ activeModule, onSelectModule, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentItem = NAV_ITEMS.find((i) => i.id === activeModule) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen w-full astra-starfield text-[#F3F6FF]">
      <Sidebar
        activeModule={activeModule}
        onSelect={onSelectModule}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header bar (compact <= 56px, well within 15% mobile sticky cap) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[rgba(148,179,255,0.14)] bg-[#0D1426] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => onSelectModule('overview')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <AstraLogo size={22} />
            <span className="text-base font-bold tracking-[0.12em] text-[#F3F6FF]">ASTRA</span>
          </button>

          <span className="text-xs font-medium text-[#9BAAC4] truncate px-2">
            {currentItem.shortLabel}
          </span>

          <button
            type="button"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(148,179,255,0.14)] bg-[#111C32] text-[#F3F6FF] shrink-0"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
