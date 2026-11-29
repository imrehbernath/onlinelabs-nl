'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { TURNSTILE_SITE_KEY, SECURITY_API_URL, SCAN_CONSENT_TEXT, SCAN_CONSENT_STORAGE_KEY, SCAN_CONSENT_MAX_AGE_MS } from '@/app/lib/securityScan';
import { checkBusinessEmail, BUSINESS_EMAIL_MESSAGE } from '@/app/lib/businessEmail';

/**
 * Publieke beveiligingsscan: toestemming en Turnstile, dan POST /api/public-scan op security.onlinelabs.nl.
 * De API geeft alleen cijfer, score en per categorie het aantal aandachtspunten; foutmeldingen zijn vaste teksten.
 * Na de uitslag kan de bezoeker zijn gegevens achterlaten (POST /api/public-lead).
 */

// Eén Turnstile-widget; geeft een token door via onToken en kan na gebruik opnieuw (elke token werkt één keer)
function Turnstile({ action, onToken, resetKey }) {
  const ref = useRef(null);
  const idRef = useRef(null);

  const render = useCallback(() => {
    if (!ref.current || !window.turnstile || idRef.current !== null) return;
    idRef.current = window.turnstile.render(ref.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action,
      language: 'nl',
      callback: (t) => onToken(t),
      'expired-callback': () => onToken(''),
      'error-callback': () => onToken(''),
    });
  }, [action, onToken]);

  useEffect(() => {
    if (window.turnstile) render();
    else window.addEventListener('ol-turnstile-ready', render);
    return () => window.removeEventListener('ol-turnstile-ready', render);
  }, [render]);

  useEffect(() => {
    if (resetKey && window.turnstile && idRef.current !== null) {
      onToken('');
      window.turnstile.reset(idRef.current);
    }
  }, [resetKey, onToken]);

  useEffect(() => () => {
    if (window.turnstile && idRef.current !== null) window.turnstile.remove(idRef.current);
  }, []);

  // vaste hoogte, zodat er niets verspringt als de widget laadt
  return <div ref={ref} className="min-h-[65px]" />;
}

async function post(path, body) {
  let res;
  try {
    res = await fetch(`${SECURITY_API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, message: 'We konden de scanner nu niet bereiken. Probeer het later opnieuw.' };
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, message: data.message || 'Er ging iets mis. Probeer het later opnieuw.' };
  return { ok: true, data };
}

const GRADE_COLORS = {
  'A+': 'text-green-700', A: 'text-green-700', B: 'text-lime-700', C: 'text-amber-700',
  D: 'text-orange-700', E: 'text-red-700', F: 'text-red-700', '?': 'text-gray-500',
};

function attentionText(c) {
  if (!c.measured) return 'Niet te meten van buitenaf';
  if (c.attention === 0) return 'Geen aandachtspunten gevonden';
  return c.attention === 1 ? '1 aandachtspunt' : `${c.attention} aandachtspunten`;
}

export default function SecurityScanResult({ initialDomain = '' }) {
  const [domain, setDomain] = useState(initialDomain);
  const [consent, setConsent] = useState(false);
  const [scanToken, setScanToken] = useState('');
  const [scanReset, setScanReset] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [result, setResult] = useState(null);

  const [lead, setLead] = useState({ name: '', email: '', phone: '', contactRequested: true });
  const [leadToken, setLeadToken] = useState('');
  const [leadReset, setLeadReset] = useState(0);
  const [sending, setSending] = useState(false);
  const [leadError, setLeadError] = useState('');
  const [leadDone, setLeadDone] = useState(false);

  const resultRef = useRef(null);
  const leadShownAt = useRef(0);
  const onScanToken = useCallback((t) => setScanToken(t), []);

  // Toestemming gegeven in de hero (klik onder de toestemmingstekst): vinkje aan en zelf starten,
  // alleen voor datzelfde domein en binnen 5 minuten. Eenmalig: de vlag wordt direct gewist.
  const [autoStart, setAutoStart] = useState(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SCAN_CONSENT_STORAGE_KEY);
      sessionStorage.removeItem(SCAN_CONSENT_STORAGE_KEY);
      const flag = raw ? JSON.parse(raw) : null;
      if (flag && flag.domain === initialDomain.trim().toLowerCase() && Date.now() - Number(flag.at) < SCAN_CONSENT_MAX_AGE_MS) {
        setConsent(true);
        setAutoStart(true);
      }
    } catch {}
  }, [initialDomain]);
  const onLeadToken = useCallback((t) => setLeadToken(t), []);

  async function startScan(e) {
    e?.preventDefault();
    if (scanning) return;
    setScanError('');
    if (!consent) { setScanError('Geef eerst toestemming voor de scan.'); return; }
    if (!scanToken) { setScanError('Wacht even tot de beveiligingscontrole klaar is.'); return; }
    setScanning(true);
    const r = await post('/api/public-scan', { domain: domain.trim(), consent: true, turnstileToken: scanToken });
    setScanning(false);
    setScanReset((n) => n + 1);
    if (!r.ok) { setScanError(r.message); return; }
    leadShownAt.current = Date.now();
    setResult(r.data);
    setDomain(r.data.domain);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('domein', r.data.domain);
      window.history.replaceState(null, '', url);
    } catch {}
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  // Zelf starten zodra Cloudflare een token geeft (meestal onzichtbaar, anders na het vakje)
  useEffect(() => {
    if (autoStart && scanToken && !scanning && !result) {
      setAutoStart(false);
      startScan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, scanToken]);

  async function sendLead(e) {
    e.preventDefault();
    setLeadError('');
    const mail = checkBusinessEmail(lead.email);
    if (mail === 'free') { setLeadError(BUSINESS_EMAIL_MESSAGE); return; }
    if (!leadToken) { setLeadError('Wacht even tot de beveiligingscontrole klaar is.'); return; }
    setSending(true);
    const r = await post('/api/public-lead', { scanId: result.id, ...lead, turnstileToken: leadToken });
    setLeadReset((n) => n + 1);
    if (!r.ok) { setSending(false); setLeadError(r.message); return; }
    // Aanvraag voorbeeldrapport: melding voor Imre en bevestiging voor de aanvrager (de lead staat al in de scanner)
    try {
      await fetch('/api/voorbeeldrapport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: lead.email.trim(), name: lead.name.trim(), domain: result.domain, source: 'scan', company_website: e.target.company_website?.value || '', form_rendered_at: leadShownAt.current }),
      });
    } catch {}
    setSending(false);
    setLeadDone(true);
  }

  const scannedAt = result ? new Date(result.scannedAt).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' }) : '';
  const input = 'w-full h-12 px-4 rounded-xl border-2 border-gray-300 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#376eb5]';

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => window.dispatchEvent(new Event('ol-turnstile-ready'))}
      />

      {!result && (
        <form onSubmit={startScan} className="space-y-6" noValidate>
          <div>
            <label htmlFor="scan-domein" className="block text-base font-semibold text-gray-900 mb-2">Domeinnaam</label>
            <input
              id="scan-domein" name="domein" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck="false"
              required maxLength={253} placeholder="jouwbedrijf.nl" value={domain} onChange={(e) => setDomain(e.target.value)}
              className={input}
            />
          </div>
          <label className="flex items-start gap-3 text-base text-gray-700 leading-relaxed cursor-pointer">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 w-5 h-5 flex-shrink-0 accent-[#376eb5]" />
            <span>{SCAN_CONSENT_TEXT}</span>
          </label>
          <Turnstile action="public-scan" onToken={onScanToken} resetKey={scanReset} />
          <div aria-live="polite">
            {scanError && <p className="text-base text-red-700 mb-4">{scanError}</p>}
            {autoStart && !scanning && <p className="text-base text-gray-700 mb-4">De scan van {domain.trim()} start zodra de beveiligingscontrole klaar is.</p>}
            {scanning && <p className="text-base text-gray-700 mb-4">Bezig met scannen van {domain.trim()}. Dit kan tot twee minuten duren.</p>}
          </div>
          <button type="submit" disabled={scanning} className="h-14 px-8 rounded-xl bg-[#376eb5] text-white font-semibold text-lg hover:bg-[#2d5a94] transition-colors disabled:opacity-60 disabled:cursor-wait">
            {scanning ? 'Bezig met scannen' : 'Start de scan'}
          </button>
        </form>
      )}

      {result && (
        <div>
          <div ref={resultRef} tabIndex={-1} className="outline-none">
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-gray-900 leading-tight tracking-tight mb-2">
              Uitslag voor {result.domain}
            </h2>
            <p className="text-base text-gray-500 mb-8">
              Gescand op {scannedAt}.{result.cached ? ' Een domein wordt hooguit één keer per dag gescand; dit is de uitslag van die scan.' : ''}
            </p>
            <div className="flex items-start gap-6 border-t-2 border-gray-900 pt-6 mb-8">
              <p className={`font-serif text-7xl lg:text-8xl font-bold leading-none flex-shrink-0 ${GRADE_COLORS[result.grade] || 'text-gray-900'}`}>{result.grade}</p>
              <div className="pt-1">
                {result.gradeLabel && (
                  <p className="text-xl lg:text-2xl font-semibold text-gray-900 leading-snug mb-2">{result.gradeLabel}</p>
                )}
                <p className="text-base lg:text-lg text-gray-600 leading-relaxed">
                  {result.score === null
                    ? 'Geen cijfer: een firewall hield de scan tegen.'
                    : result.capped
                      ? 'Het cijfer is lager door een kritiek punt. Dat bespreken we persoonlijk.'
                      : `Gebaseerd op de zes beveiligingsheaders die bepalen hoe de browser bezoekers beschermt: ${result.score} van 100 punten.`}
                </p>
              </div>
            </div>
            {result.counts && (
              <dl className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-6 mb-10">
                {[
                  ['Kritiek', result.counts.critical, result.counts.critical > 0 ? 'text-red-700' : 'text-gray-900'],
                  ['Aandachtspunten', result.counts.warning, result.counts.warning > 0 ? 'text-amber-700' : 'text-gray-900'],
                  ['Adviezen', result.counts.advice, 'text-[#376eb5]'],
                  ['In orde', result.counts.safe, 'text-gray-900'],
                  ['Niet gemeten', result.counts.notMeasured, 'text-gray-500'],
                ].map(([label, n, color]) => (
                  <div key={label} className="flex flex-col border-t border-gray-200 pt-3">
                    <dt className="order-2 mt-2 text-sm text-gray-600">{label}</dt>
                    <dd className={`order-1 font-serif text-4xl font-bold leading-none ${color}`}>{n}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="divide-y divide-gray-200 border-y border-gray-200 mb-8">
              {result.categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-4">
                  <span className="text-lg font-semibold text-gray-900">{c.name}</span>
                  <span className={`text-base text-right ${c.attention > 0 ? 'text-red-700 font-semibold' : 'text-gray-600'}`}>{attentionText(c)}</span>
                </li>
              ))}
            </ul>
            <div className="border-l-4 border-[#376eb5] pl-5 mb-12">
              <p className="text-lg font-semibold text-gray-900 mb-1">Dit is een scan op hoofdlijnen.</p>
              <p className="text-base lg:text-lg text-gray-600 leading-relaxed">We kijken hier alleen naar wat elke bezoeker van buiten ziet. Onze volledige scan is veel uitgebreider: met toestemming kijken we ook binnen in je website en op de server. Gaan we ermee aan de slag, dan werken we naar een A.</p>
            </div>
          </div>

          <div className="border-t-2 border-gray-900 pt-8">
            <h2 className="font-serif text-2xl lg:text-3xl font-bold text-gray-900 leading-tight mb-3">Wil je weten wat er speelt?</h2>
            {leadDone ? (
              <p className="text-lg text-gray-700" role="status">Dank je, we hebben je gegevens ontvangen. We sturen je het voorbeeldrapport persoonlijk toe.</p>
            ) : (
              <form onSubmit={sendLead} className="space-y-5" noValidate>
                <p className="text-lg text-gray-600 leading-relaxed">Laat je gegevens achter. Dan bespreken we welke punten het zijn en wat eerst moet, en sturen we je een voorbeeld van het volledige rapport.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lead-name" className="block text-base font-semibold text-gray-900 mb-2">Naam</label>
                    <input id="lead-name" type="text" autoComplete="name" required maxLength={120} value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} className={input} />
                  </div>
                  <div>
                    <label htmlFor="lead-email" className="block text-base font-semibold text-gray-900 mb-2">Zakelijk e-mailadres</label>
                    <input id="lead-email" type="email" autoComplete="email" required maxLength={200} value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} className={input} />
                  </div>
                  <div>
                    <label htmlFor="lead-phone" className="block text-base font-semibold text-gray-900 mb-2">Telefoon <span className="font-normal text-gray-500">(niet verplicht)</span></label>
                    <input id="lead-phone" type="tel" autoComplete="tel" maxLength={30} value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} className={input} />
                  </div>
                </div>
                <label className="flex items-start gap-3 text-base text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={lead.contactRequested} onChange={(e) => setLead({ ...lead, contactRequested: e.target.checked })} className="mt-1 w-5 h-5 flex-shrink-0 accent-[#376eb5]" />
                  <span>Neem contact met me op over de uitslag.</span>
                </label>
                {/* Honeypot: onzichtbaar en niet tabbaar, alleen bots vullen dit in */}
                <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
                <Turnstile action="public-lead" onToken={onLeadToken} resetKey={leadReset} />
                <div aria-live="polite">{leadError && <p className="text-base text-red-700">{leadError}</p>}</div>
                <button type="submit" disabled={sending} className="h-14 px-8 rounded-xl bg-[#376eb5] text-white font-semibold text-lg hover:bg-[#2d5a94] transition-colors disabled:opacity-60 disabled:cursor-wait">
                  {sending ? 'Bezig met versturen' : 'Verstuur'}
                </button>
                <p className="text-sm text-gray-500">We gebruiken je gegevens alleen om contact op te nemen over deze scan. Zie de <Link href="/privacyverklaring" className="text-[#376eb5] hover:underline">privacyverklaring</Link>.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
