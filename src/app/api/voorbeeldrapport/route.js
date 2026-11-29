import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { checkBotId } from 'botid/server';
import { isRateLimited } from '@/lib/spam-filter';
import { checkBusinessEmail, BUSINESS_EMAIL_MESSAGE } from '@/app/lib/businessEmail';

/**
 * Aanvraag van het voorbeeldbeveiligingsrapport, alleen met een zakelijk e-mailadres.
 * Het rapport wordt niet automatisch verstuurd: Imre krijgt een melding en stuurt het persoonlijk.
 * De aanvrager krijgt een korte bevestiging. Zelfde onzichtbare spamchecks als het contactformulier.
 *
 * Body: { email, name?, domain?, source: 'pagina' | 'scan', company_website (honeypot), form_rendered_at }
 */

const resend = new Resend(process.env.RESEND_API_KEY);

const ALLOWED_HOSTS = ['onlinelabs.nl', 'www.onlinelabs.nl'];
const MIN_FILL_MS = 2000;
const MAX_FORM_AGE_MS = 6 * 60 * 60 * 1000;

function hostnameFrom(value) {
  if (!value) return null;
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isAllowedHost(hostname) {
  if (!hostname) return false;
  if (ALLOWED_HOSTS.includes(hostname)) return true;
  if (process.env.VERCEL_ENV !== 'production' && hostname.endsWith('.vercel.app')) return true;
  if (process.env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return true;
  return false;
}

function hasTrustedOrigin(request) {
  const origin = hostnameFrom(request.headers.get('origin'));
  if (origin) return isAllowedHost(origin);
  const referer = hostnameFrom(request.headers.get('referer'));
  if (referer) return isAllowedHost(referer);
  return false;
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded ? forwarded.split(',')[0].trim() : request.headers.get('x-real-ip')) || 'onbekend';
}

const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Nette succesrespons, ook als we een bot stil weigeren: geen hint voor de bot
const OK = () => NextResponse.json({ success: true }, { status: 200 });

export async function POST(request) {
  try {
    if (!hasTrustedOrigin(request)) {
      return NextResponse.json({ error: 'Verzoek geweigerd' }, { status: 403 });
    }

    let botCheck = null;
    try {
      botCheck = await checkBotId();
    } catch (error) {
      console.error('BotID check mislukt, aanvraag wordt doorgelaten:', error);
    }
    if (botCheck?.isBot && !botCheck.isVerifiedBot) {
      return NextResponse.json({ error: 'Verzoek geweigerd' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const email = clean(body.email, 200).toLowerCase();
    const name = clean(body.name, 120);
    const domain = clean(body.domain, 253);
    const source = body.source === 'scan' ? 'scan' : 'pagina';

    const ip = clientIp(request);
    if (isRateLimited(ip)) {
      console.warn('🚫 Voorbeeldrapport geweigerd: rate limit', `ip=${ip}`);
      return OK();
    }

    // Honeypot en invultijd: stil weigeren
    if (typeof body.company_website === 'string' && body.company_website.trim()) return OK();
    const elapsed = Date.now() - Number(body.form_rendered_at);
    if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS) return OK();

    const check = checkBusinessEmail(email);
    if (check === 'invalid') return NextResponse.json({ error: 'Vul een geldig e-mailadres in.' }, { status: 400 });
    if (check === 'free') return NextResponse.json({ error: BUSINESS_EMAIL_MESSAGE }, { status: 400 });

    const bron = source === 'scan' ? `na de publieke scan${domain ? ` van ${domain}` : ''}` : 'op /skills/website-beveiliging';
    // Vanaf de dienstpagina is het een aanvraag voor het volledige rapport van hun eigen site
    const soort = source === 'scan' ? 'voorbeeldrapport beveiliging' : 'volledig beveiligingsrapport';
    const site = domain || email.split('@')[1];

    // Melding voor Imre (Resend gooit niet bij een fout maar geeft { error } terug)
    const melding = await resend.emails.send({
      from: 'OnlineLabs <website@onlinelabs.nl>',
      to: process.env.RESEND_TO_EMAIL || 'hallo@onlinelabs.nl',
      replyTo: email,
      subject: `Aanvraag ${soort}: ${email}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">
        <h2 style="margin:0 0 12px">Aanvraag ${soort}</h2>
        <p style="margin:0 0 4px"><strong>E-mail:</strong> <a href="mailto:${esc(email)}">${esc(email)}</a></p>
        ${name ? `<p style="margin:0 0 4px"><strong>Naam:</strong> ${esc(name)}</p>` : ''}
        <p style="margin:0 0 4px"><strong>${domain ? 'Gescande site' : 'Site (uit e-mailadres)'}:</strong> ${esc(site)}</p>
        <p style="margin:0 0 16px"><strong>Aangevraagd:</strong> ${esc(bron)}</p>
        <p style="margin:0;color:#6b7280">Neem persoonlijk contact op. De aanvrager heeft een bevestiging gekregen.</p>
      </div>`,
    });
    if (melding?.error) throw new Error(`melding niet verstuurd: ${melding.error.message || melding.error.name}`);

    // Bevestiging voor de aanvrager (mislukt dit, dan heeft Imre de aanvraag wel)
    const bevestiging = await resend.emails.send({
      from: 'OnlineLabs <website@onlinelabs.nl>',
      to: email,
      replyTo: 'hallo@onlinelabs.nl',
      subject: source === 'scan' ? 'Je aanvraag voor het voorbeeldrapport' : 'Je aanvraag voor het beveiligingsrapport',
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">
        <p style="margin:0 0 12px">Hallo${name ? ` ${esc(name)}` : ''},</p>
        <p style="margin:0 0 12px">${source === 'scan' ? 'Bedankt voor je aanvraag. We sturen je het voorbeeld van ons beveiligingsrapport persoonlijk toe.' : 'Bedankt voor je aanvraag. We nemen persoonlijk contact met je op over het volledige rapport van je website.'}</p>
        <p style="margin:0 0 12px">Vragen? Bel ons op 020 820 20 22 of beantwoord deze mail.</p>
        <p style="margin:0">Met vriendelijke groet,<br>OnlineLabs<br>Herengracht 221, Amsterdam</p>
      </div>`,
    });
    if (bevestiging?.error) console.error('Bevestiging voorbeeldrapport niet verstuurd:', bevestiging.error);

    return OK();
  } catch (error) {
    console.error('Voorbeeldrapport-aanvraag mislukt:', error);
    return NextResponse.json({ error: 'Er ging iets mis. Probeer het later opnieuw of mail naar hallo@onlinelabs.nl.' }, { status: 500 });
  }
}
