import { notFound } from 'next/navigation';
import Link from 'next/link';
import SecurityScanResult from '@/app/components/SecurityScanResult';
import { SCAN_ENABLED } from '@/app/lib/securityScan';

// Scanpagina van de publieke beveiligingsscan. Alleen onder /skills/website-beveiliging en alleen
// als de scan aan staat (Turnstile-sitekey in src/app/lib/securityScan.js). Niet indexeren:
// de inhoud hangt af van de bezoeker.

export const dynamicParams = true;

export function generateStaticParams() {
  return SCAN_ENABLED ? [{ slug: 'website-beveiliging' }] : [];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug !== 'website-beveiliging' || !SCAN_ENABLED) return { title: 'Pagina niet gevonden' };
  return {
    title: { absolute: 'Beveiligingsscan | OnlineLabs' },
    description: 'Scan je website op de bekende zwakke plekken. Je ziet direct je cijfer van A+ tot F.',
    robots: { index: false, follow: true },
    alternates: { canonical: '/skills/website-beveiliging' },
  };
}

export default async function SecurityScanPage({ params, searchParams }) {
  const { slug } = await params;
  if (slug !== 'website-beveiliging' || !SCAN_ENABLED) notFound();

  const sp = await searchParams;
  const domein = typeof sp?.domein === 'string' ? sp.domein.slice(0, 253) : '';

  return (
    <section className="bg-white pt-32 lg:pt-40 pb-20 lg:pb-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <p className="text-[#2d5a94] font-semibold text-sm tracking-widest uppercase mb-4">
            <Link href="/skills/website-beveiliging" className="hover:underline">Website beveiliging</Link>
          </p>
          <h1 className="font-serif text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight mb-4">
            Beveiligingsscan.
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-10">
            Een passieve scan van buitenaf: we kijken alleen naar wat elke bezoeker ook ziet. Je krijgt een cijfer van A+ tot F en per onderdeel het aantal aandachtspunten.
          </p>
          <SecurityScanResult initialDomain={domein} />
        </div>
      </div>
    </section>
  );
}
