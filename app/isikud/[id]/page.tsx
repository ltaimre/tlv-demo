import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getIsik,
  getIsikud,
  getMuutused,
  resolveIsikId,
  getIsikuAsendussuhted,
} from "@/lib/data";
import type { Muutus, Isik } from "@/types";

export async function generateStaticParams() {
  const { readFileSync } = await import("fs");
  const path = await import("path");
  const filePath = path.join(process.cwd(), "public", "data", "isikud.json");
  const isikud = JSON.parse(readFileSync(filePath, "utf-8")) as Isik[];
  return isikud.map((i) => ({ id: String(i.id) }));
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function IsikProfiilPage({ params }: Props) {
  const { id } = await params;
  const isikId = parseInt(id);

  const [isik, isikud, koikMuutused] = await Promise.all([
    getIsik(isikId),
    getIsikud(),
    getMuutused(),
  ]);

  if (!isik) notFound();

  // Isiku otsesed muutused (isik_id === isikId)
  const otsesedMuutused = koikMuutused.filter((m) => m.isik_id === isikId);

  // Muutused nime järgi sobitades (kus isik_id puudub)
  const nimeSobitatudMuutused = koikMuutused.filter((m) => {
    if (m.isik_id !== null) return false;
    const resolved = resolveIsikId(m.perenimi, m.eesnimi, isikud);
    return resolved === isikId;
  });

  const koikIsikuMuutused = [
    ...otsesedMuutused,
    ...nimeSobitatudMuutused,
  ].sort((a, b) => a.jk_kronol - b.jk_kronol);

  // Asendussuhted uue funktsiooniga (korrektne suund)
  const asendussuhted = getIsikuAsendussuhted(isikId, koikMuutused, isikud);

  const KOOSSEISU_AASTAD = [
    { aasta: 1917, label: "1917–1919" },
    { aasta: 1919, label: "1919–1921" },
    { aasta: 1921, label: "1921–1923" },
    { aasta: 1924, label: "1924–1926" },
    { aasta: 1927, label: "1927–1929" },
    { aasta: 1930, label: "1930–1934" },
    { aasta: 1934, label: "1934–1939" },
    { aasta: 1939, label: "1940" },
    { aasta: 1940, label: "1940–1941" },
  ];

  const altNimed = [
    isik.alt_perenimi,
    isik.alt_eesnimi ? `(${isik.alt_eesnimi})` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const nimekirjad = new Set<string>();
  koikIsikuMuutused.forEach((m) => {
    if (m.nimekiri) nimekirjad.add(m.nimekiri);
  });

  const isikMap = new Map<number, Isik>(isikud.map((i) => [i.id, i]));

  return (
    <div className="max-w-4xl">
      {/* Navigeerimine */}
      <div className="mb-4">
        <Link href="/isikud" className="text-sm text-stone-500 hover:text-stone-700">
          ← Kõik isikud
        </Link>
      </div>

      {/* Päis */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">
          {isik.perenimi} {isik.eesnimi}
        </h1>
        {altNimed && (
          <p className="text-sm text-stone-500 mt-0.5">
            Alternatiivsed nimekujud: {altNimed}
          </p>
        )}
        <div className="flex flex-wrap gap-2 mt-3">
          {nimekirjad.size > 0 &&
            Array.from(nimekirjad).map((nk) => (
              <span key={nk} className="badge-stone">
                {nk}
              </span>
            ))}
        </div>
      </div>

      {/* Koosseisude täpid */}
      <div className="bg-white border border-stone-200 rounded p-4 mb-6">
        <h2 className="text-sm font-semibold text-stone-700 mb-3">Koosseisud</h2>
        <div className="flex flex-wrap gap-2">
          {KOOSSEISU_AASTAD.map(({ aasta, label }) => {
            const valitud = isik.valitud.includes(aasta);
            return (
              <div
                key={aasta}
                className={`px-3 py-1.5 rounded text-xs border ${
                  valitud
                    ? "bg-blue-50 border-blue-200 text-blue-800 font-medium"
                    : "bg-stone-50 border-stone-200 text-stone-400"
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Asendussuhted — uus sektsioon */}
      {(asendussuhted.asendab.length > 0 || asendussuhted.asendatud.length > 0) && (
        <div className="bg-white border border-stone-200 rounded p-4 mb-6">
          <h2 className="text-sm font-semibold text-stone-700 mb-3">
            Asendussuhted
          </h2>

          {asendussuhted.asendab.length > 0 && (
            <div className="mb-4">
              <div className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">
                Asendas
              </div>
              <div className="space-y-1">
                {asendussuhted.asendab.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Link
                      href={`/isikud/${s.isik.id}`}
                      className="text-blue-700 font-medium"
                    >
                      {s.isik.perenimi} {s.isik.eesnimi}
                    </Link>
                    {s.kuupaev && (
                      <span className="text-stone-400 font-mono text-xs">
                        {s.kuupaev}
                      </span>
                    )}
                    {s.nimekiri && (
                      <span className="badge-stone">{s.nimekiri}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {asendussuhted.asendatud.length > 0 && (
            <div>
              <div className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">
                Asendati
              </div>
              <div className="space-y-1">
                {asendussuhted.asendatud.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Link
                      href={`/isikud/${s.isik.id}`}
                      className="text-blue-700 font-medium"
                    >
                      {s.isik.perenimi} {s.isik.eesnimi}
                    </Link>
                    <span className="text-stone-400 text-xs">asendas seda volinikku</span>
                    {s.kuupaev && (
                      <span className="text-stone-400 font-mono text-xs">
                        {s.kuupaev}
                      </span>
                    )}
                    {s.nimekiri && (
                      <span className="badge-stone">{s.nimekiri}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Muutuste kirjed */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-stone-700 mb-3">
          Muutuste kirjed ({koikIsikuMuutused.length})
          {nimeSobitatudMuutused.length > 0 && (
            <span className="font-normal text-stone-400 ml-2">
              (sh {nimeSobitatudMuutused.length} nime järgi sobitatud)
            </span>
          )}
        </h2>

        {koikIsikuMuutused.length === 0 ? (
          <p className="text-sm text-stone-400 italic">
            Muutuste kirjeid ei leitud
          </p>
        ) : (
          <div className="bg-white border border-stone-200 rounded overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-stone-200 bg-stone-50">
                <tr>
                  <th className="sortable-th">Nr</th>
                  <th className="sortable-th">Sündmus</th>
                  <th className="sortable-th">Kuupäev</th>
                  <th className="sortable-th">Nimekiri</th>
                  <th className="sortable-th">Asendusinfo</th>
                  <th className="sortable-th hidden md:table-cell">Protokoll</th>
                  <th className="sortable-th hidden lg:table-cell">Täpsustus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {koikIsikuMuutused.map((m) => (
                  <MuutusRida key={m.jk_kronol} muutus={m} isikMap={isikMap} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MuutusRida({
  muutus,
  isikMap,
}: {
  muutus: Muutus;
  isikMap: Map<number, Isik>;
}) {
  const sündmused: { label: string; date: string; colorClass: string }[] = [];

  if (muutus.liitus)
    sündmused.push({ label: "Liitus", date: muutus.liitus, colorClass: "text-green-700" });
  if (muutus.lahkus)
    sündmused.push({ label: "Lahkus", date: muutus.lahkus, colorClass: "text-red-700" });
  if (muutus.suri)
    sündmused.push({ label: "Suri", date: muutus.suri, colorClass: "text-gray-600" });
  if (muutus.ryhma_vahetus)
    sündmused.push({ label: "Rühmavahetus", date: muutus.ryhma_vahetus, colorClass: "text-amber-600" });
  if (muutus.peatatud)
    sündmused.push({ label: "Peatatud", date: muutus.peatatud, colorClass: "text-purple-600" });

  const asendatav = muutus.asendatav_id ? isikMap.get(muutus.asendatav_id) : null;
  const asendaja = muutus.asendaja_id ? isikMap.get(muutus.asendaja_id) : null;

  return (
    <tr className="hover:bg-stone-50">
      <td className="table-cell-base text-stone-400 font-mono text-xs">
        {muutus.jk_kronol}
      </td>
      <td className="table-cell-base">
        {sündmused.map((s) => (
          <span key={s.label} className={`${s.colorClass} block text-xs`}>
            {s.label}
          </span>
        ))}
        {sündmused.length === 0 && <span className="text-stone-400">—</span>}
      </td>
      <td className="table-cell-base font-mono text-xs">
        {sündmused.map((s) => (
          <span key={s.label} className="block">{s.date}</span>
        ))}
      </td>
      <td className="table-cell-base text-stone-600 text-xs">
        {muutus.nimekiri ?? "—"}
      </td>
      <td className="table-cell-base text-xs">
        {/* asendatav_id: liituja kirjel — keda see isik asendas */}
        {asendatav && (
          <span className="block text-stone-500">
            Asendas:{" "}
            <Link href={`/isikud/${asendatav.id}`} className="text-blue-700">
              {asendatav.perenimi} {asendatav.eesnimi}
            </Link>
          </span>
        )}
        {/* asendaja_id: lahkuja kirjel — kes seda isikut asendas */}
        {asendaja && (
          <span className="block text-stone-500">
            Asendaja:{" "}
            <Link href={`/isikud/${asendaja.id}`} className="text-blue-700">
              {asendaja.perenimi} {asendaja.eesnimi}
            </Link>
          </span>
        )}
        {!asendatav && !asendaja && (
          <span className="text-stone-300">—</span>
        )}
      </td>
      <td className="table-cell-base hidden md:table-cell">
        {muutus.fail ? (
          <span className="source-ref">{muutus.fail}</span>
        ) : (
          <span className="text-stone-300">—</span>
        )}
      </td>
      <td className="table-cell-base text-stone-500 text-xs hidden lg:table-cell">
        {muutus.tapsustus ?? "—"}
      </td>
    </tr>
  );
}
