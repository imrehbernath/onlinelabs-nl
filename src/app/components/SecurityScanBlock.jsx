import { SCAN_PAGE_PATH } from '@/app/lib/securityScan';

/**
 * Scanblok direct onder de hero van /skills/website-beveiliging.
 * Een gewoon GET-formulier naar de scanpagina: werkt zonder JavaScript en verspringt niet.
 * Toestemming, Turnstile en de scan zelf gebeuren op de scanpagina.
 */
export default function SecurityScanBlock() {
  return (
    <section id="scan" className="bg-white py-12 lg:py-16 scroll-mt-24 border-t border-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-serif text-3xl lg:text-4xl font-bold text-gray-900 leading-tight tracking-tight mb-4">
            Scan je website.
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed mb-8">
            Vul je domeinnaam in. Je ziet direct je cijfer van A+ tot F en per onderdeel hoeveel aandachtspunten er zijn. De scan kijkt alleen naar wat elke bezoeker van buiten ook ziet.
          </p>
          <form action={SCAN_PAGE_PATH} method="get" className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <label htmlFor="scan-domein" className="sr-only">Domeinnaam</label>
            <input
              id="scan-domein"
              name="domein"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck="false"
              required
              maxLength={253}
              placeholder="jouwbedrijf.nl"
              className="flex-1 min-w-0 h-14 px-5 rounded-xl border-2 border-gray-300 text-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#376eb5]"
            />
            <button
              type="submit"
              className="h-14 px-8 rounded-xl bg-[#376eb5] text-white font-semibold text-lg hover:bg-[#2d5a94] transition-colors whitespace-nowrap"
            >
              Scan mijn website
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
