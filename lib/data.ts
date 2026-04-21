/**
 * Andmekihi moodul — kõik andmelugemise loogika on siin.
 * Praegu loeb JSON-faile public/data/ kaustast (fs.readFileSync build-ajal).
 * Tulevikus saab selle asendada Google Drive API kutsete või mõne muu
 * andmeallikaga ilma komponente muutmata.
 */

import { readFileSync } from "fs";
import path from "path";
import type { Koosseis, Isik, Muutus, AsenduspaarLaiendatud } from "@/types";
export { formatKuupaev } from "@/lib/format";

function readDataFile<T>(filename: string): T {
  const filePath = path.join(process.cwd(), "public", "data", filename);
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

export async function getKoosseisud(): Promise<Koosseis[]> {
  return readDataFile<Koosseis[]>("koosseisud.json");
}

export async function getIsikud(): Promise<Isik[]> {
  return readDataFile<Isik[]>("isikud.json");
}

export async function getMuutused(): Promise<Muutus[]> {
  return readDataFile<Muutus[]>("muutused.json");
}

export async function getIsik(id: number): Promise<Isik | null> {
  const isikud = await getIsikud();
  return isikud.find((i) => i.id === id) ?? null;
}

export async function getMuutusedByIsik(isikId: number): Promise<Muutus[]> {
  const [muutused, isikud] = await Promise.all([getMuutused(), getIsikud()]);
  const isik = isikud.find((i) => i.id === isikId);

  return muutused.filter((m) => {
    if (m.isik_id === isikId) return true;
    if (m.asendaja_id === isikId) return true;
    if (m.asendatav_id === isikId) return true;
    if (m.isik_id === null && isik) {
      const resolvedId = resolveIsikId(m.perenimi, m.eesnimi, isikud);
      if (resolvedId === isikId) return true;
    }
    return false;
  });
}

/**
 * Leiab isiku ID nime järgi, arvestades ka alternatiivseid nimekujusid.
 * ~197 muutuste kirjel puudub isik_id — neid sobitatakse selle funktsiooni abil.
 */
export function resolveIsikId(
  perenimi: string | null,
  eesnimi: string | null,
  isikud: Isik[]
): number | null {
  if (!perenimi && !eesnimi) return null;

  const normPere = normalizeName(perenimi);
  const normEes = normalizeName(eesnimi);

  for (const isik of isikud) {
    const perenimedKokku = buildNameVariants(isik.perenimi, isik.alt_perenimi);
    const eesnimedKokku = buildNameVariants(isik.eesnimi, isik.alt_eesnimi);

    for (const pere of perenimedKokku) {
      for (const ees of eesnimedKokku) {
        if (normalizeName(pere) === normPere && normalizeName(ees) === normEes) {
          return isik.id;
        }
      }
    }
  }

  return null;
}

function normalizeName(name: string | null): string {
  if (!name) return "";
  return name.trim().toLowerCase();
}

function buildNameVariants(primary: string | null, alt: string | null): string[] {
  const variants: string[] = [];
  if (primary) variants.push(primary);
  if (alt) {
    for (const v of alt.split(",")) {
      const trimmed = v.trim();
      if (trimmed) variants.push(trimmed);
    }
  }
  return variants.length > 0 ? variants : [""];
}



/**
 * Leia kõik asenduspaarid: kes keda asendas.
 * Kasutab kirjeid, kus asendatav_id on täidetud (liituja kirjel).
 */
export function getAsenduspaarid(
  muutused: Muutus[],
  isikud: Isik[]
): AsenduspaarLaiendatud[] {
  const isikMap = new Map<number, Isik>(isikud.map((i) => [i.id, i]));
  const result: AsenduspaarLaiendatud[] = [];

  for (const m of muutused) {
    if (m.asendatav_id === null) continue;
    // Liituja: eelistame isik_id, muidu otsime nime järgi
    const liitujaId =
      m.isik_id ?? resolveIsikId(m.perenimi, m.eesnimi, isikud);
    if (liitujaId === null) continue;

    const liituja = isikMap.get(liitujaId);
    const asendatav = isikMap.get(m.asendatav_id);
    if (!liituja || !asendatav) continue;

    result.push({
      liituja,
      asendatav,
      kuupaev: m.liitus ?? null,
      nimekiri: m.nimekiri ?? null,
      jk_kronol: m.jk_kronol,
    });
  }

  return result;
}

/**
 * Leia konkreetse isiku asendussuhted:
 *  - asendab: keda see isik on asendanud (kirjel asendatav_id täidetud, isik on liituja)
 *  - asendatud: kes on seda isikut asendanud (kirjel asendaja_id täidetud, isik on lahkuja)
 */
export function getIsikuAsendussuhted(
  isikId: number,
  muutused: Muutus[],
  isikud: Isik[]
): {
  asendab: { isik: Isik; kuupaev: string | null; nimekiri: string | null }[];
  asendatud: { isik: Isik; kuupaev: string | null; nimekiri: string | null }[];
} {
  const isikMap = new Map<number, Isik>(isikud.map((i) => [i.id, i]));

  // Kirjed, kus see isik liitus ja asendas kedagi (asendatav_id täidetud)
  const asendab = muutused
    .filter((m) => {
      if (m.asendatav_id === null) return false;
      const liitujaId =
        m.isik_id ?? resolveIsikId(m.perenimi, m.eesnimi, isikud);
      return liitujaId === isikId;
    })
    .map((m) => {
      const asendatav = isikMap.get(m.asendatav_id!);
      if (!asendatav) return null;
      return {
        isik: asendatav,
        kuupaev: m.liitus ?? null,
        nimekiri: m.nimekiri ?? null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  // Kirjed, kus see isik lahkus ja teda asendati (asendaja_id täidetud)
  const asendatud = muutused
    .filter((m) => {
      if (m.asendaja_id === null) return false;
      const lahkujaId =
        m.isik_id ?? resolveIsikId(m.perenimi, m.eesnimi, isikud);
      return lahkujaId === isikId;
    })
    .map((m) => {
      const asendaja = isikMap.get(m.asendaja_id!);
      if (!asendaja) return null;
      return {
        isik: asendaja,
        kuupaev: m.lahkus ?? null,
        nimekiri: m.nimekiri ?? null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return { asendab, asendatud };
}
