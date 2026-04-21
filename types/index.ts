export interface Koosseis {
  aastad: string | number;
  kuup_valimised: string | null;
  kuup_esimene_koosolek: string | null;
  kuup_viimane_koosolek: string | null;
  valimisnimekiri_allikas: string | null;
  valimistulemuste_nimekiri_allikas: string | null;
  volinike_kandidaatide_nimekiri_allikas: string | null;
}

export interface Isik {
  id: number;
  perenimi: string | null;
  alt_perenimi: string | null;
  eesnimi: string | null;
  alt_eesnimi: string | null;
  valitud: number[];
}

export interface Muutus {
  jk_kronol: number;
  isik_id: number | null;
  perenimi: string | null;
  eesnimi: string | null;
  nimekiri: string | null;
  liitus: string | null;        // kuupäev — isik liitus volikoguga
  lahkus: string | null;        // kuupäev — isik lahkus volikogust
  suri: string | null;
  ryhma_vahetus: string | null;
  peatatud: string | null;
  fail: string | null;
  tapsustus: string | null;
  asendaja_id: number | null;   // viide isikud.id — KES seda isikut asendab (lahkuja kirjel)
  asendatav_id: number | null;  // viide isikud.id — KEDA see isik asendab (liituja kirjel)
}

export interface AsenduspaarLaiendatud {
  liituja: Isik;
  asendatav: Isik;
  kuupaev: string | null;
  nimekiri: string | null;
  jk_kronol: number;
}

// Abi-tüübid
export type MuutusTyyp = "liitus" | "lahkus" | "suri" | "ryhma_vahetus" | "peatatud";

export interface IsikWithStats extends Isik {
  muutusteArv: number;
  nimekirjad: string[];
}
