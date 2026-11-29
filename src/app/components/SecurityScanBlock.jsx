'use client';

import { SCAN_PAGE_PATH, SCAN_CONSENT_TEXT, SCAN_CONSENT_STORAGE_KEY } from '@/app/lib/securityScan';

// Klik = toestemming (de tekst staat onder de knop): de scanpagina mag dan zelf starten.
function rememberConsent(e) {
  try {
    const domain = String(new FormData(e.currentTarget).get('domein') || '').trim().toLowerCase();
    if (domain) sessionStorage.setItem(SCAN_CONSENT_STORAGE_KEY, JSON.stringify({ domain, at: Date.now() }));
  } catch {}
}

/**
 * Scanblok van /skills/website-beveiliging: kop, uitleg en een gewoon GET-formulier naar de scanpagina.
 * Werkt zonder JavaScript en verspringt niet. De toestemmingstekst staat onder de knop: met JavaScript start
 * de scanpagina daarna zelf; zonder JavaScript vraagt de scanpagina de toestemming nog een keer.
 *
 * inHero: compacte variant direct onder de intro in de hero (geen eigen sectie).
 */
export default function SecurityScanBlock({ inHero = false }) {
  const content = (
    <>
      <h2 className={`font-serif font-bold text-gray-900 leading-tight tracking-tight mb-3 ${inHero ? 'text-2xl lg:text-3xl' : 'text-3xl lg:text-4xl'}`}>
        Snelle scan.
      </h2>
      <p className={`text-gray-600 leading-relaxed mb-6 ${inHero ? 'text-base lg:text-lg' : 'text-lg'}`}>
        Vul je domeinnaam in en zie direct je cijfer van A+ tot F. De snelle scan kijkt op hoofdlijnen, alleen naar wat elke bezoeker van buiten ziet. Niet alle problemen komen hierin naar boven. Die staan in het volledige rapport.
      </p>
      <form action={SCAN_PAGE_PATH} method="get" onSubmit={rememberConsent} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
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
          className="w-full sm:w-auto sm:flex-1 min-w-0 h-14 px-5 rounded-xl border-2 border-gray-300 bg-white text-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#376eb5]"
        />
        <button
          type="submit"
          className="h-14 px-8 rounded-xl bg-[#376eb5] text-white font-semibold text-lg hover:bg-[#2d5a94] transition-colors whitespace-nowrap"
        >
          Scan mijn website
        </button>
      </form>
      <p className="max-w-2xl mx-auto mt-3 text-sm text-gray-500 leading-relaxed">
        Met een klik op Scan mijn website bevestig je: &ldquo;{SCAN_CONSENT_TEXT}&rdquo;
      </p>
    </>
  );

  if (inHero) {
    return (
      <div id="scan" className="max-w-2xl mx-auto scroll-mt-24 border-t border-gray-200 pt-8">
        {content}
      </div>
    );
  }

  return (
    <section id="scan" className="bg-white py-12 lg:py-16 scroll-mt-24 border-t border-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">{content}</div>
      </div>
    </section>
  );
}
