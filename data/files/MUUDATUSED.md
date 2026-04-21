# Muudatused: rakenduse lihtsustamine — ainult isikute vaade

## Ülesanne

Eemalda rakendusest kõik lehed peale isikutega seotud lehekülgede. Alles jäävad:

- `/` — avaleht (lihtsustatud, suunab isikute tabelile)
- `/isikud` — otsitav ja filtreeritav tabel kõigist 286 volinikust
- `/isikud/[id]` — isiku profiilileht

Kõik muu eemalda: `/ajatelg`, `/nimekirjad`, `/vorgustik`, `/allikad` ja nendega seotud komponendid, navigatsioon, jne.

## Mida alles jätta ja parandada

### Avaleht `/`
- Lühike sissejuhatus ("Tartu Linnavolikogu 1917–1940 uurimisandmebaas")
- Link isikute tabelile
- Kokkuvõtlik statistika: 286 isikut, 9 koosseisu, 635 muutust

### Isikute tabel `/isikud`
Jääb nagu on, koos:
- Otsing (ka alt_perenimi ja alt_eesnimi põhjal)
- Sortimine
- Filtrid valimisaasta ja nimekirja järgi
- Visuaalsed täpid 8 valimisaasta jaoks
- Muutuste arv
- Rida klikitav → `/isikud/[id]`

### Isiku profiil `/isikud/[id]`
Jääb nagu on, koos:
- Päis: täisnimi, alternatiivsed nimekujud
- Isiku ajatelg: millal valitud, millal liitus/lahkus, mis nimekirjades
- Muutuste tabel koos täpsustuste ja protokollifailidega
- **Asendussuhted** (vt allpool)
- Allikaviited

### Asendussuhete loogika

Kõik kolm ID-välja failis `muutused.json` viitavad `isikud.json` väljale `id`:

- **`isik_id`** — kelle kohta see muutuse kirje käib
- **`asendatav_id`** — viide `isikud.id`-le: **keda** see isik asendab (liituja kirjel)
- **`asendaja_id`** — viide `isikud.id`-le: **kes** seda isikut asendab (lahkuja kirjel)

Isiku profiilis kuva sektsioon "Asendussuhted":
- **"Asendas:"** — lingid isikutele, keda see volinik asendas (kuupäev, nimekiri)
- **"Asendatud:"** — lingid isikutele, kes seda volinikku asendasid (kuupäev, nimekiri)

Muutuste tabelis kuva iga kirje juures:
- Kui `asendatav_id` on olemas: "Asendab: [nimi]" koos lingiga
- Kui `asendaja_id` on olemas: "Asendaja: [nimi]" koos lingiga

### Uuendatud `muutused.json`

Asenda `public/data/muutused.json` kaasasoleva failiga (endised `0` väärtused on nüüd `null`).

## Mida eemaldada

- `/ajatelg` leht ja komponendid
- `/nimekirjad` leht ja komponendid
- `/vorgustik` leht ja komponendid
- `/allikad` leht ja komponendid
- Navigatsioonis viited nendele lehtedele
- Kasutamata impordid ja abifunktsioonid `lib/data.ts`-ist (aga jäta alles kõik, mida isikute lehed kasutavad)
