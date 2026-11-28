// Zakelijk e-mailadres: geen gratis of consumenten-mailadressen (Gmail, Outlook, Hotmail, providers).
// Gedeeld door het formulier (direct melden) en de API (afdwingen).

export const FREE_EMAIL_DOMAINS = new Set([
  // internationaal
  'gmail.com', 'googlemail.com', 'outlook.com', 'outlook.nl', 'outlook.be', 'hotmail.com', 'hotmail.nl', 'hotmail.be',
  'live.com', 'live.nl', 'live.be', 'msn.com', 'yahoo.com', 'yahoo.nl', 'yahoo.be', 'ymail.com', 'rocketmail.com',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'aim.com', 'gmx.com', 'gmx.net', 'gmx.de', 'gmx.nl', 'mail.com',
  'proton.me', 'protonmail.com', 'pm.me', 'tutanota.com', 'tuta.io', 'zoho.com', 'yandex.com', 'yandex.ru', 'web.de',
  'fastmail.com', 'hey.com',
  // Nederlandse en Belgische providers
  'ziggo.nl', 'upcmail.nl', 'chello.nl', 'casema.nl', 'kpnmail.nl', 'kpnplanet.nl', 'planet.nl', 'hetnet.nl', 'home.nl',
  'quicknet.nl', 'telfort.nl', 'tele2.nl', 'online.nl', 'zonnet.nl', 'wanadoo.nl', 'freeler.nl', 'caiway.nl',
  'solcon.nl', 'onsbrabantnet.nl', 'xs4all.nl', 'versatel.nl', 'tiscali.nl', 'kabelfoon.nl', 'zeelandnet.nl',
  'telenet.be', 'skynet.be', 'proximus.be', 'scarlet.be',
]);

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const BUSINESS_EMAIL_MESSAGE = 'Gebruik je zakelijke e-mailadres, dus geen Gmail, Outlook, Hotmail of een ander gratis adres.';

/** 'ok', 'invalid' (geen geldig adres) of 'free' (gratis of consumentenadres). */
export function checkBusinessEmail(value) {
  const email = String(value ?? '').trim().toLowerCase();
  if (!email || email.length > 200 || !EMAIL.test(email)) return 'invalid';
  const domain = email.split('@')[1];
  return FREE_EMAIL_DOMAINS.has(domain) ? 'free' : 'ok';
}
