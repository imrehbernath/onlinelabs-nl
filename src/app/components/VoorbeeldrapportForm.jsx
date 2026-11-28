'use client';

import { useEffect, useRef, useState } from 'react';
import { checkBusinessEmail, BUSINESS_EMAIL_MESSAGE } from '@/app/lib/businessEmail';

/**
 * Voorbeeldrapport aanvragen met een zakelijk e-mailadres. Het rapport wordt persoonlijk verstuurd
 * (POST /api/voorbeeldrapport); de PDF staat niet op de site.
 */
export default function VoorbeeldrapportForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const renderedAt = useRef(0);

  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    const check = checkBusinessEmail(email);
    if (check === 'invalid') return setError('Vul een geldig e-mailadres in.');
    if (check === 'free') return setError(BUSINESS_EMAIL_MESSAGE);
    setStatus('sending');
    try {
      const res = await fetch('/api/voorbeeldrapport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          source: 'pagina',
          company_website: e.target.company_website.value,
          form_rendered_at: renderedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus('idle');
        return setError(data.error || 'Er ging iets mis. Probeer het later opnieuw.');
      }
      setStatus('done');
    } catch {
      setStatus('idle');
      setError('Er ging iets mis. Probeer het later opnieuw.');
    }
  }

  if (status === 'done') {
    return (
      <p className="text-lg text-gray-900 font-semibold" role="status">
        Dank je. We sturen je het voorbeeldrapport persoonlijk toe.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <label htmlFor="voorbeeldrapport-email" className="block text-base font-semibold text-gray-900">
        Vraag het voorbeeldrapport aan
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id="voorbeeldrapport-email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
          placeholder="naam@jouwbedrijf.nl"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-describedby="voorbeeldrapport-hint"
          className="w-full sm:w-auto sm:flex-1 min-w-0 h-12 px-4 rounded-xl border-2 border-gray-300 bg-white text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#376eb5]"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="h-12 px-6 rounded-xl bg-[#376eb5] text-white font-semibold text-base hover:bg-[#2d5a94] transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-wait"
        >
          {status === 'sending' ? 'Bezig met versturen' : 'Aanvragen'}
        </button>
      </div>
      {/* Honeypot: onzichtbaar en niet tabbaar, alleen bots vullen dit in */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
      <p id="voorbeeldrapport-hint" className="text-sm text-gray-500">Met je zakelijke e-mailadres. We sturen het rapport persoonlijk.</p>
      <div aria-live="polite">{error && <p className="text-sm text-red-700">{error}</p>}</div>
    </form>
  );
}
