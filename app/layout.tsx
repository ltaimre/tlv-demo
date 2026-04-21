import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tartu Linnavolikogu 1917–1940",
  description:
    "Tartu Linnavolikogu koosseisude, volinike ja muutuste uurijate andmebaas (1917–1941)",
};

const navLinks = [
  { href: "/", label: "Avaleht" },
  { href: "/isikud", label: "Isikud" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="et">
      <body>
        <header className="border-b border-stone-200 bg-white sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-12">
            <Link
              href="/"
              className="text-sm font-semibold text-stone-900 no-underline hover:text-stone-700"
            >
              TLV 1917–1940
            </Link>
            <nav className="flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded no-underline transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
        <footer className="border-t border-stone-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-stone-400">
            Tartu Linnavolikogu 1917–1940 · Andmed: ERA fondid, Riigi Teataja ·
            Ainult lugemiseks
          </div>
        </footer>
      </body>
    </html>
  );
}
