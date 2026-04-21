import Link from "next/link";
import { getKoosseisud, getIsikud, getMuutused } from "@/lib/data";

export default async function HomePage() {
  const [koosseisud, isikud, muutused] = await Promise.all([
    getKoosseisud(),
    getIsikud(),
    getMuutused(),
  ]);

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-stone-900 mb-2">
        Tartu Linnavolikogu 1917–1940
      </h1>
      <p className="text-stone-600 text-sm leading-relaxed mb-6">
        Uurimisandmebaas Tartu Linnavolikogu koosseisude ja volinike kohta
        ajavahemikus 1917–1941. Andmed põhinevad arhiiviallikatel (ERA fondid,
        Riigi Teataja) ja iga kuvatav fakt on tagasiviidav algallikale.
      </p>

      <div className="flex gap-6 mb-8 text-sm text-stone-500 border-b border-stone-200 pb-6">
        <span>
          <strong className="text-stone-900 text-lg">{isikud.length}</strong>
          <span className="block text-xs">volinikku</span>
        </span>
        <span>
          <strong className="text-stone-900 text-lg">{koosseisud.length}</strong>
          <span className="block text-xs">koosseisu</span>
        </span>
        <span>
          <strong className="text-stone-900 text-lg">{muutused.length}</strong>
          <span className="block text-xs">muutust</span>
        </span>
      </div>

      <Link
        href="/isikud"
        className="inline-flex items-center gap-2 px-4 py-2 bg-stone-900 text-white text-sm rounded hover:bg-stone-700 no-underline transition-colors"
      >
        Sirvi volinikke →
      </Link>
    </div>
  );
}
