// Publieke beveiligingsscan op /skills/website-beveiliging.
// De scan zelf draait in de OnlineLabs Security-app (security.onlinelabs.nl, POST /api/public-scan en
// /api/public-lead); deze site toont alleen het formulier, de uitslag en het leadformulier.

// Publieke sitekey van de Cloudflare Turnstile-widget (mag in de code; de geheime sleutel staat
// alleen in Vercel bij onlinelabs-security). Leeg = scan uit: geen blok, geen scanpagina.
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGXUR4X3mgWBZPbL';

export const SCAN_ENABLED = TURNSTILE_SITE_KEY !== '';

export const SECURITY_API_URL = 'https://security.onlinelabs.nl';

export const SCAN_PAGE_PATH = '/skills/website-beveiliging/scan';

// Moet letterlijk gelijk zijn aan PUBLIC_CONSENT_TEXT in onlinelabs-security
// (src/lib/public-api/config.ts): die tekst wordt bij elke scan vastgelegd.
export const SCAN_CONSENT_TEXT =
  'Ik ben eigenaar of beheerder van deze website, of heb toestemming van de eigenaar, voor een passieve beveiligingsscan: OnlineLabs bekijkt alleen wat elke bezoeker van buitenaf ook ziet.';
