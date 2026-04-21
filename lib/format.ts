/**
 * Puhtad abifunktsioonid — ei importi 'fs', töötavad nii serveris kui kliendis.
 */

export function formatKuupaev(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parts = dateStr.split(/[,;]/);
  return parts
    .map((p) => {
      const trimmed = p.trim();
      const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (isoMatch) {
        return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`;
      }
      if (/^\d{2}\.\d{2}\.\d{4}$/.test(trimmed)) return trimmed;
      return trimmed;
    })
    .join(", ");
}

export function getKoosseisStartYear(aastad: string | number): number {
  const str = String(aastad);
  const match = str.match(/\d{4}/);
  return match ? parseInt(match[0]) : 0;
}

export function getKoosseisEndYear(aastad: string | number): number {
  const str = String(aastad);
  const matches = str.match(/\d{4}/g);
  return matches ? parseInt(matches[matches.length - 1]) : 0;
}
