export interface LiveSolarPlanetState {
  id: string;
  naifId: string;
  name: string;
  epochLabel: string;
  xAu: number;
  yAu: number;
  zAu: number;
  distanceAu: number;
  speedKms: number;
  eclipticLongitudeDeg: number;
  eclipticLatitudeDeg: number;
}

export interface SolarSystemLiveResponse {
  planets: LiveSolarPlanetState[];
  source: 'nasa_jpl_horizons_live';
  sourceLabel: string;
  sourceUrl: string;
  epochUtc: string;
  fetchedAt: string;
  cached: boolean;
  cacheTtlSeconds: number;
}
