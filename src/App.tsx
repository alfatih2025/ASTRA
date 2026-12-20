/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import type { ModuleId } from './types/simulation';
import { AppShell } from './components/layout/AppShell';
import { useExoplanets } from './hooks/useExoplanets';
import { Overview } from './pages/Overview';
import { ExoplanetExplorer } from './pages/ExoplanetExplorer';
import { TransitLab } from './pages/TransitLab';
import { GravityLab } from './pages/GravityLab';
import { StellarSpectrum } from './pages/StellarSpectrum';
import { ScienceLibrary } from './pages/ScienceLibrary';
import { About } from './pages/About';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const { data, stats, isLoading, error, loadLive, loadSampleDemo } = useExoplanets();

  const handleSelectModule = (module: ModuleId) => {
    setActiveModule(module);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell activeModule={activeModule} onSelectModule={handleSelectModule}>
      {activeModule === 'overview' ? (
        <Overview
          onNavigate={handleSelectModule}
          exoplanetData={data}
          stats={stats}
          isLoadingData={isLoading}
          dataError={error}
          onRetryData={() => void loadLive(true)}
        />
      ) : null}

      {activeModule === 'exoplanets' ? (
        <ExoplanetExplorer
          data={data}
          stats={stats}
          isLoading={isLoading}
          error={error}
          onRefreshLive={() => void loadLive(true)}
          onLoadSample={() => void loadSampleDemo()}
        />
      ) : null}

      {activeModule === 'transit' ? <TransitLab /> : null}
      {activeModule === 'gravity' ? <GravityLab /> : null}
      {activeModule === 'spectrum' ? <StellarSpectrum /> : null}
      {activeModule === 'library' ? (
        <ScienceLibrary onNavigateModule={handleSelectModule} />
      ) : null}
      {activeModule === 'about' ? <About onNavigateModule={handleSelectModule} /> : null}
    </AppShell>
  );
}
