# Tartu Linnavolikogu 1917–1940: uurijate andmebaas

## Projekti eesmärk

Luua Next.js veebirakendus, mis võimaldab ajaloolastel ja uurijatel interaktiivselt uurida Tartu Linnavolikogu koosseise, voliniku, valimisnimekirju ja muutusi ajavahemikus 1917–1941. Andmed on arhiiviallikatel põhinevad (ERA fondid, Riigi Teataja) ja iga kuvatav fakt peab olema tagasiviidav algallikale.

## Sihtrühm

Ajaloolased, arhivaarid, uurijad. Rakendus peab olema **infotihe ja täpne**, mitte lihtsustatud. Kõik allikaviited (ERA signatuurid, Riigi Teataja numbrid, protokollide failinimed) peavad olema kuvatud.

## Tehnoloogia

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** kujunduseks
- **shadcn/ui** komponentideks (tabelid, otsingukastid, dialoogid)
- Andmete visualiseerimine: **D3.js** võrgustiku jaoks, **Recharts** diagrammideks, oma SVG ajatelje jaoks
- Andmed esialgu **kohalikud JSON-failid** kaustas `public/data/` — kuid andmete lugemine peab olema abstraheeritud ühte `lib/data.ts` moodulisse, et tulevikus saaks lihtsalt Google Drive API-le üle minna ilma komponente muutmata.

## Andmestruktuur

Kolm JSON-faili on juba ette valmistatud kaustas `public/data/`:

### `koosseisud.json` (9 kirjet)
```ts
{
  aastad: string;              // nt "1917-1919"
  kuup_valimised: string | null;
  kuup_esimene_koosolek: string | null;
  kuup_viimane_koosolek: string | null;
  valimisnimekiri_allikas: string | null;              // ERA signatuur
  valimistulemuste_nimekiri_allikas: string | null;    // Riigi Teataja viide
  volinike_kandidaatide_nimekiri_allikas: string | null;
}
```

### `isikud.json` (286 kirjet)
```ts
{
  id: number;
  perenimi: string | null;
  alt_perenimi: string | null;     // alternatiivne perekonnanime kuju
  eesnimi: string | null;
  alt_eesnimi: string | null;
  valitud: number[];               // valimisaastate massiiv, nt [1927, 1930, 1934, 1939]
}
```

**TÄHTIS:** `valitud` massiivis olevate aastate olemasolu = isik valiti sel aastal. Ära tõlgenda väärtusi muud moodi.

### `muutused.json` (635 kirjet)
```ts
{
  jk_kronol: number;               // kronoloogiline järjekorranumber
  isik_id: number | null;          // viide isikud.id
  perenimi: string | null;
  eesnimi: string | null;
  nimekiri: string | null;         // valimisnimekiri, nt "nr 1", "Töörahwa Ühise wäerinna nimekiri"
  liitus: string | null;           // kuupäev YYYY-MM-DD
  lahkus: string | null;
  suri: string | null;
  ryhma_vahetus: string | null;
  peatatud: string | null;
  fail: string | null;             // protokolli failinimi
  tapsustus: string | null;        // vabatekstiline täpsustus
  asendaja_id: number | null;      // viide isikud.id
  asendatav_id: number | null;     // viide isikud.id
}
```

**Tähelepanu:** ~197 muutuste kirjel puudub `isik_id` — nad tuleb sobitada `perenimi` + `eesnimi` järgi `isikud.json`-ile. Tee selleks `lib/data.ts`-i abifunktsioon `resolveIsikId(perenimi, eesnimi)`, mis vajadusel ka alternatiivseid nimekujusid kontrollib.

## Leheküljed ja funktsionaalsus

### 1. Avaleht `/`
- Lühike sissejuhatus projekti kohta
- Kõigi 9 koosseisu kaardid (aastad, voliniku arv, valimiskuupäev)
- Kiirlingid kõikidele alajaotustele

### 2. Ajatelg `/ajatelg`
- Horisontaalne SVG ajatelg 1917 → 1941
- Iga koosseis tähistatud plokina, mille pikkus vastab kestusele
- Klikk koosseisul → detailpaneel paremal: allikad, voliniku arv, nimekirjade jaotus
- Ajatelje alla paigutatud muutuste sündmused (liitumised, lahkumised, surmad) väikeste märkidena — hover näitab detaile
- Filter: näita ainult teatud sündmuste tüüpe

### 3. Isikud `/isikud`
- Otsitav ja sorditav tabel kõigist 286 volinikust
- Veerud: nimi, alternatiivsed nimed, valitud koosseisud (visuaalsed täpid 8 aasta jaoks), muutuste arv
- Otsing töötab ka alt_perenimi ja alt_eesnimi põhjal
- Filter valimisaasta, nimekirja järgi
- Rida klikitav → `/isikud/[id]`

### 4. Isiku profiil `/isikud/[id]`
- Päises: täisnimi, alternatiivsed nimekujud
- **Ajatelg sellele isikule**: millal valitud, millal liitus/lahkus, mis nimekirjades
- Tabel kõigist selle isiku muutuste kirjetest (635-st), koos täpsustuste ja protokollifailidega
- Kui isik asendas kedagi või teda asendati — lingid teistele profiilidele
- Allikaviited iga sündmuse juures

### 5. Nimekirjad `/nimekirjad`
- Loetelu kõigist unikaalsetest valimisnimekirjadest muutuste andmestikust
- Iga nimekirja juures: liikmete arv, tegevusperioodid, volinikud
- Võrdlusvaade: vali 2–4 nimekirja, võrdle nende suurust ja liikumist ajas (Recharts bar/line)
- Arvesta, et andmetes on samad nimekirjad erineva kirjapildiga (nt "nr 4" vs "Töörahwa Ühise wäerinna nimekiri Nr.4" vs "töörahwa ühise wäerinna nimekiri Nr. 4") — paku võimalus neid käsitsi grupeerida või tee fuzzy matching heuristikaga, aga kuva algne kirjapilt alati ka

### 6. Võrgustik `/vorgustik`
- D3.js force-directed graaf
- Sõlmed = isikud, servad = asendussuhted (`asendaja_id` → `asendatav_id`)
- Sõlme suurus = koosseisude arv, milles isik oli
- Värv = dominantne nimekiri/fraktsioon
- Klikk sõlmel → avab isiku profiili
- Filter koosseisu järgi: näita ainult ühe koosseisu võrgustikku

### 7. Allikad `/allikad`
- Loetelu kõigist andmetes viidatud arhiiviallikatest
- Grupeeritud: ERA fondid, Riigi Teataja numbrid, Eestimaa Kubermangu Teataja, protokollifailid
- Iga allika juures: mitu kirjet sellele viitab, lingid vastavatele lehekülgedele

## Tehnilised nõuded

### Andmete kiht (`lib/data.ts`)
Kõik andmelugemise loogika ühes failis — see on tulevikus Google Drive API-le ümberkirjutamise punkt:

```ts
// Täna: loeb JSON-e public/data/ kaustast
// Tulevikus: asendatakse Google Drive API kutsetega
export async function getKoosseisud(): Promise<Koosseis[]> { ... }
export async function getIsikud(): Promise<Isik[]> { ... }
export async function getMuutused(): Promise<Muutus[]> { ... }
export async function getIsik(id: number): Promise<Isik | null> { ... }
export async function getMuutusedByIsik(id: number): Promise<Muutus[]> { ... }
export function resolveIsikId(perenimi: string, eesnimi: string, isikud: Isik[]): number | null { ... }
```

Ära lisa andmeid komponentidesse otse — alati läbi selle mooduli.

### TypeScript tüübid
Loo `types/index.ts` kõigi andmetüüpide jaoks (Koosseis, Isik, Muutus) vastavalt ülal kirjeldatud struktuurile.

### Keel ja lokaliseerimine
- **Kogu UI eesti keeles.** Kuupäevad eesti formaadis (`dd.MM.yyyy`).
- Ajalooliste nimekirjade nimed säilitada **täpselt sellisel kujul**, nagu andmetes (vanad kirjaviisid nagu "wäerinna" ja "rahwaerakonna" peavad jääma).

### Kvaliteet
- Kõik lehed peavad töötama ka mobiilis
- Tabelid peavad olema sorditavad ja otsitavad
- Kõik sisemised lingid `next/link`-iga
- Laadimise olekud ja tühjade tulemuste sõnumid

### Ära tee praegu
- Autentimist
- Andmete muutmist UI-s (ainult lugemine)
- Google Drive API integratsiooni (aga arhitektuur peab olema valmis seda lisama)
- Serveripoolset renderdamist dünaamiliste andmetega — kõik staatiliselt genereeritav (`generateStaticParams` isiku lehtede jaoks)

## Käivitamise sammud

1. `npx create-next-app@latest tlv-andmebaas --typescript --tailwind --app --eslint`
2. Paiguta olemasolevad JSON-failid `public/data/` kausta (need on juba ette valmistatud, vt `data/` kausta projekti juurtes)
3. Paigalda lisasõltuvused: `npm install d3 @types/d3 recharts lucide-react`
4. Seadista shadcn/ui: `npx shadcn@latest init`
5. Loo `types/index.ts` ja `lib/data.ts`
6. Ehita lehed ülaltoodud järjekorras (1 → 7)
7. Iga lehe järel testi, et andmed kuvatakse õigesti ja lingid toimivad

## Kokkuvõte arendajale

See on **uurimistöö tööriist**, mitte turundusleht. Eelista infotihedust lihtsusele. Iga fakt peab olema jälgitav allikale. Küsimuste korral küsi kasutajalt täpsustust, ära oleta.
