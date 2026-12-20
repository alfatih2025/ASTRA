export function formatNumber(
  value: number | null | undefined,
  decimals = 2,
  fallback = 'Tidak tersedia'
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatWithUnit(
  value: number | null | undefined,
  unit: string,
  decimals = 2,
  fallback = 'Tidak tersedia'
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return `${formatNumber(value, decimals)} ${unit}`;
}

export function formatDateTimeId(isoString: string | null | undefined): string {
  if (!isoString) return 'Tidak tersedia';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Tidak tersedia';
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
