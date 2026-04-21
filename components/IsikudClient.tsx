"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import type { Isik, Muutus } from "@/types";

interface Props {
  isikud: Isik[];
  muutused: Muutus[];
}

const KOOSSEISU_AASTAD = [1917, 1919, 1921, 1924, 1927, 1930, 1934, 1939, 1940];

type SortKey = "perenimi" | "eesnimi" | "koosseisud" | "muutused";
type SortDir = "asc" | "desc";

function normSearch(s: string): string {
  return s.toLowerCase().trim();
}

function isikMatchesSearch(isik: Isik, query: string): boolean {
  const q = normSearch(query);
  if (!q) return true;
  const fields = [
    isik.perenimi,
    isik.eesnimi,
    isik.alt_perenimi,
    isik.alt_eesnimi,
  ]
    .filter(Boolean)
    .flatMap((f) => f!.split(",").map((v) => v.trim()));

  return fields.some((f) => normSearch(f).includes(q));
}

export default function IsikudClient({ isikud, muutused }: Props) {
  const [query, setQuery] = useState("");
  const [filterAasta, setFilterAasta] = useState<number | null>(null);
  const [filterNimekiri, setFilterNimekiri] = useState<string>("");
  const [sortKey, setSortKey] = useState<SortKey>("perenimi");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(0);

  const PAGE_SIZE = 50;

  // Unikaalsed nimekirjad filtriks
  const allNimekirjad = useMemo(() => {
    const set = new Set<string>();
    muutused.forEach((m) => {
      if (m.nimekiri) set.add(m.nimekiri);
    });
    return Array.from(set).sort();
  }, [muutused]);

  // Isiku muutuste arv
  const muutusteArvByIsik = useMemo(() => {
    const map = new Map<number, number>();
    muutused.forEach((m) => {
      if (m.isik_id !== null) {
        map.set(m.isik_id, (map.get(m.isik_id) ?? 0) + 1);
      }
    });
    return map;
  }, [muutused]);

  // Isiku nimekirjad
  const nimekirjadByIsik = useMemo(() => {
    const map = new Map<number, Set<string>>();
    muutused.forEach((m) => {
      if (m.isik_id !== null && m.nimekiri) {
        if (!map.has(m.isik_id)) map.set(m.isik_id, new Set());
        map.get(m.isik_id)!.add(m.nimekiri);
      }
    });
    return map;
  }, [muutused]);

  const filtered = useMemo(() => {
    let result = isikud;

    if (query) {
      result = result.filter((i) => isikMatchesSearch(i, query));
    }

    if (filterAasta !== null) {
      result = result.filter((i) => i.valitud.includes(filterAasta!));
    }

    if (filterNimekiri) {
      result = result.filter((i) => {
        const nk = nimekirjadByIsik.get(i.id);
        return nk?.has(filterNimekiri) ?? false;
      });
    }

    return result;
  }, [isikud, query, filterAasta, filterNimekiri, nimekirjadByIsik]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "perenimi":
          cmp = (a.perenimi ?? "").localeCompare(b.perenimi ?? "", "et");
          break;
        case "eesnimi":
          cmp = (a.eesnimi ?? "").localeCompare(b.eesnimi ?? "", "et");
          break;
        case "koosseisud":
          cmp = a.valitud.length - b.valitud.length;
          break;
        case "muutused":
          cmp =
            (muutusteArvByIsik.get(a.id) ?? 0) -
            (muutusteArvByIsik.get(b.id) ?? 0);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortKey, sortDir, muutusteArvByIsik]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(0);
  }

  function SortIndicator({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span className="text-stone-300 ml-1">↕</span>;
    return (
      <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-1">Isikud</h1>
      <p className="text-sm text-stone-500 mb-4">
        {isikud.length} volinikku kokku · otsing töötab ka alternatiivsete nimede järgi
      </p>

      {/* Otsi + filtrid */}
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          placeholder="Otsi nime järgi..."
          className="border border-stone-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-stone-500 w-56"
        />

        <select
          value={filterAasta ?? ""}
          onChange={(e) => {
            setFilterAasta(e.target.value ? parseInt(e.target.value) : null);
            setPage(0);
          }}
          className="border border-stone-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-stone-500"
        >
          <option value="">Kõik koosseisud</option>
          {KOOSSEISU_AASTAD.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          value={filterNimekiri}
          onChange={(e) => {
            setFilterNimekiri(e.target.value);
            setPage(0);
          }}
          className="border border-stone-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-stone-500 max-w-xs"
        >
          <option value="">Kõik nimekirjad</option>
          {allNimekirjad.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        {(query || filterAasta || filterNimekiri) && (
          <button
            onClick={() => {
              setQuery("");
              setFilterAasta(null);
              setFilterNimekiri("");
              setPage(0);
            }}
            className="px-3 py-1.5 text-sm text-stone-500 border border-stone-200 rounded hover:bg-stone-50"
          >
            Tühista filtrid
          </button>
        )}

        <span className="ml-auto text-sm text-stone-400 self-center">
          {filtered.length} tulemust
        </span>
      </div>

      {/* Tabel */}
      <div className="bg-white border border-stone-200 rounded overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-stone-200 bg-stone-50">
            <tr>
              <th
                className="sortable-th"
                onClick={() => toggleSort("perenimi")}
              >
                Perenimi <SortIndicator col="perenimi" />
              </th>
              <th
                className="sortable-th"
                onClick={() => toggleSort("eesnimi")}
              >
                Eesnimi <SortIndicator col="eesnimi" />
              </th>
              <th className="sortable-th text-center hidden sm:table-cell">
                Alternatiivsed nimed
              </th>
              <th
                className="sortable-th text-center"
                onClick={() => toggleSort("koosseisud")}
              >
                Koosseisud <SortIndicator col="koosseisud" />
              </th>
              <th
                className="sortable-th text-center hidden md:table-cell"
                onClick={() => toggleSort("muutused")}
              >
                Muutused <SortIndicator col="muutused" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {paginated.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-8 text-center text-stone-400 text-sm"
                >
                  Tulemusi ei leitud
                </td>
              </tr>
            )}
            {paginated.map((isik) => (
              <IsikRow
                key={isik.id}
                isik={isik}
                muutusteArv={muutusteArvByIsik.get(isik.id) ?? 0}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Leheküljed */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 mt-3 text-sm">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 border border-stone-200 rounded disabled:opacity-40"
          >
            ←
          </button>
          <span className="text-stone-500">
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-3 py-1 border border-stone-200 rounded disabled:opacity-40"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

function IsikRow({
  isik,
  muutusteArv,
}: {
  isik: Isik;
  muutusteArv: number;
}) {
  const KOOSSEISU_AASTAD = [1917, 1919, 1921, 1924, 1927, 1930, 1934, 1939, 1940];

  const altNimed = [
    isik.alt_perenimi ? `${isik.alt_perenimi}` : null,
    isik.alt_eesnimi ? `(${isik.alt_eesnimi})` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <tr className="hover:bg-stone-50 transition-colors">
      <td className="table-cell-base">
        <Link
          href={`/isikud/${isik.id}`}
          className="font-medium text-stone-900 hover:text-blue-700"
        >
          {isik.perenimi ?? "—"}
        </Link>
      </td>
      <td className="table-cell-base text-stone-700">{isik.eesnimi ?? "—"}</td>
      <td className="table-cell-base text-stone-400 text-xs hidden sm:table-cell">
        {altNimed || "—"}
      </td>
      <td className="table-cell-base">
        <div className="flex gap-0.5 justify-center flex-wrap">
          {KOOSSEISU_AASTAD.map((aasta) => (
            <span
              key={aasta}
              title={String(aasta)}
              className={`w-2.5 h-2.5 rounded-sm inline-block ${
                isik.valitud.includes(aasta)
                  ? "bg-blue-500"
                  : "bg-stone-200"
              }`}
            />
          ))}
        </div>
      </td>
      <td className="table-cell-base text-center text-stone-500 text-xs hidden md:table-cell">
        {muutusteArv > 0 ? muutusteArv : "—"}
      </td>
    </tr>
  );
}
