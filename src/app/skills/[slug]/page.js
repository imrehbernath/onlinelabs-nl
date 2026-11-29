import ServiceHero from '@/app/components/ServiceHero';
import TextImageSection from '@/app/components/TextImageSection';
import ProcessSection from '@/app/components/ProcessSection';
import ServicesListSection from '@/app/components/ServicesListSection';
import LogoSlider from '@/app/components/LogoSlider';
import CTASection from '@/app/components/CTASection';
import FAQSection from '@/app/components/FAQSection';
import GEOToolSection from '@/app/components/GEOToolSection';
import PricingSection from '@/app/components/PricingSection';
import TechStackSection from '@/app/components/TechStackSection';
import WebsitesGallery from '@/app/components/WebsitesGallery';
import TestimonialsSection from '@/app/components/TestimonialsSection';
import AIresultsGallery from '@/app/components/AIresultsGallery';
import WebsiteCalculator from '@/app/components/WebsiteCalculator';
import { notFound } from 'next/navigation';
import { getServiceBySlug, getHomepageSettings, getAllServices, getTestimonials } from '@/app/lib/wordpress';
import he from 'he';
import websiteBeveiliging from '@/app/data/websiteBeveiliging';
import SecurityScanBlock from '@/app/components/SecurityScanBlock';
import VoorbeeldrapportForm from '@/app/components/VoorbeeldrapportForm';
import WebsiteBeveiligingTabs from '@/app/components/WebsiteBeveiligingTabs';
import RapportBijschrift from '@/app/components/RapportBijschrift';
import { SCAN_ENABLED } from '@/app/lib/securityScan';

// Skills-pagina's waarvan de inhoud vast in de code staat. Voor deze slugs
// wordt WordPress niet bevraagd; staat er toch een item in WordPress, dan wint de code.
const CODE_SERVICES = {
  'website-beveiliging': websiteBeveiliging,
};

const WP_URL = 'https://cdn.onlinelabs.nl';
const SITE_URL = 'https://www.onlinelabs.nl';

// Instellingen per pagina. Alleen slugs die hier staan krijgen dit gedrag;
// alle andere skills-pagina's renderen precies zoals voorheen.
// - plainEyebrow: subtitle in de hero als gewone <p>, zonder pill en vinkje
// - anchors: id op een tekstsectie, op basis van de titel uit WordPress
// - ogImageAlt: alt-tekst bij de Open Graph-afbeelding
// - schemaGraph: alle JSON-LD in één @graph met verwijzingen naar Rank Math
// - hideCtaTrust: geen regel met vinkjes onder de CTA-knop
const PAGE_OPTIONS = {
  'website-beveiliging': {
    plainEyebrow: true,
    hideCtaTrust: true,
    plainLists: true,
    scanBlock: true, // scanblok (id="scan") als eigen sectie direct onder de hero
    hideHeroTrust: true, // geen trustregel en geen scrollpijl in de hero
    plainHeroButtons: true, // heroknoppen zonder pijl, tekst breekt niet af
    hideScrollArrows: true, // geen stuiterende pijlen onder de tekst+afbeelding-secties
    anchors: { 'Wat we controleren en oplossen.': 'wat-we-doen' },
    ogImageAlt: 'Website beveiliging bij OnlineLabs: scannen, beveiligen en bewaken',
    schemaGraph: true,
  },
};

// Hardcoded aanvullingen op FAQ-antwoorden uit WordPress: per slug en vraag een stuk HTML achteraan.
// Geldt voor de zichtbare FAQ en de FAQ-structured data. Verandert de vraag in WordPress, dan valt het weg.
const FAQ_APPENDS = {
  'website-snelheid-optimalisatie': {
    'Hoe houd ik mijn website snel na optimalisatie?': '<p>Verouderde plugins zijn ook een beveiligingsrisico. Met een <a href="/skills/website-beveiliging">beveiligingsscan</a> zie je of je site dicht zit.</p>',
  },
};

// HTML uit een ACF-veld naar platte tekst voor JSON-LD
function toPlainText(html) {
  if (!html) return '';
  // Alleen gewone witruimte samenvoegen: een harde spatie (bijv. in "€ 350") blijft staan,
  // zodat de FAQ in de structured data precies gelijk is aan de zichtbare tekst
  // Bloktags worden een spatie, inline tags (zoals een link) verdwijnen zonder spatie: anders
  // staat er 'onderhoud .' in plaats van 'onderhoud.' en wijkt de FAQ af van de zichtbare tekst
  return he.decode(
    html.replace(/<\/?(p|div|br|li|ul|ol|h[1-6]|blockquote|tr|td|th|table)\b[^>]*>/gi, ' ').replace(/<[^>]*>/g, '')
  ).replace(/[ \t\n\r\f\v]+/g, ' ').trim();
}

// Helper: Replace WordPress URLs with production URLs
function replaceWpUrls(str) {
  if (!str) return str;
  return str.replace(
    /https:\/\/wordpress-988065-5984089\.cloudwaysapps\.com/g,
    SITE_URL
  );
}

// Dummy data (BEHOUDEN als fallback)
const dummyServiceData = {
  'seo-specialist': {
    title: 'SEO specialist – Hoger in Google én zichtbaar in AI',
    subtitle: 'Sinds 2008',
    description: `Steeds meer zoekgedrag verschuift naar ChatGPT, Perplexity en Google AI. Is jouw bedrijf daar al zichtbaar?

Als SEO specialist in Amsterdam helpen wij bedrijven groeien met datagedreven SEO die werkt in traditionele zoekmachines én AI-antwoorden – zonder afhankelijk te worden van dure advertenties.

Vanuit ons kantoor aan de Herengracht in Amsterdam combineren we techniek, content en structuur voor maximale zichtbaarheid – in Google, Perplexity en Claude.`,
    heroSection: {
      title: 'SEO specialist – Hoger in Google én zichtbaar in AI',
      subtitle: 'Sinds 2008',
      description: `Steeds meer zoekgedrag verschuift naar ChatGPT, Perplexity en Google AI. Is jouw bedrijf daar al zichtbaar?

Als SEO specialist in Amsterdam helpen wij bedrijven groeien met datagedreven SEO die werkt in traditionele zoekmachines én AI-antwoorden – zonder afhankelijk te worden van dure advertenties.

Vanuit ons kantoor aan de Herengracht in Amsterdam combineren we techniek, content en structuur voor maximale zichtbaarheid – in Google, Perplexity en Claude.`,
      ctaText: 'Neem contact op',
      ctaUrl: '/contact',
      secondaryCtaText: '',
      secondaryCtaUrl: '',
      serviceColor: 'green'
    },
    pageSections: [
      {
        type: 'text_image',
        layout: 'image-right',
        title: 'Waarom jouw bedrijf een SEO specialist nodig heeft',
        content: `
          <p class="mb-4"><strong>Google voert jaarlijks 4.000+ updates uit.</strong> AI-platformen zoals ChatGPT veranderen hoe mensen zoeken. En jouw concurrenten investeren al in vindbaarheid – in beide kanalen.</p>
          
          <p class="mb-4">Zonder strategische SEO-expertise verlies je marktaandeel aan bedrijven die wél investeren in structurele zichtbaarheid. Niet alleen in Google, maar ook in de AI-antwoorden waar steeds meer beslissingen worden genomen.</p>
          
          <p class="mb-6">Bij OnlineLabs combineren we sinds 2008 technische SEO, contentstrategie en GEO-optimalisatie (Generative Engine Optimization). Zo blijf jij zichtbaar, ongeacht hoe het zoeklandschap verandert – van traditionele zoekresultaten tot AI-gegenereerde antwoorden.</p>
          
          <h3 class="text-xl font-bold text-gray-900 mb-4">Onze SEO-aanpak: slim, snel en toekomstgericht</h3>
          
          <ul class="space-y-3">
            <li><strong>Sinds 2008 bewezen SEO-expertise</strong><br/>15+ jaar resultaat in uiteenlopende sectoren</li>
            <li><strong>Data-gedreven zonder black box</strong><br/>Transparante strategieën met meetbare groei</li>
            <li><strong>Techniek + content + structuur</strong><br/>Alles sluit naadloos op elkaar aan – zonder standaard templates</li>
            <li><strong>AI-proof & toekomstgericht</strong><br/>Structured data, semantische HTML en GEO voor AI-antwoorden</li>
            <li><strong>Groei, geen quick wins</strong><br/>SEO voor duurzame leads, omzet en zichtbaarheid</li>
            <li><strong>Inzichtelijk & toegankelijk</strong><br/>Maandelijkse updates afgestemd op jouw doelen</li>
          </ul>
        `,
        video: {
          webm: 'https://cdn.onlinelabs.nl/wp-content/uploads/2025/01/18075451/organisch-zoekverkeer-seo-video.webm',
          mp4: 'https://cdn.onlinelabs.nl/wp-content/uploads/2025/01/18075451/organisch-zoekverkeer-seo-video.mp4'
        },
        serviceColor: 'green',
        background: 'white'
      },
      {
        type: 'text_image',
        layout: 'image-left',
        title: 'Traditionele SEO + AI-Zichtbaarheid',
        content: `
          <p class="mb-6">Sinds 2008 help ik bedrijven groeien met <strong>SEO die werkt – in zoekmachines én AI-platformen.</strong> Waar anderen kiezen tussen traditionele SEO of AI-optimalisatie, combineer ik beide. Want zonder sterke SEO-fundamenten, geen AI-zichtbaarheid.</p>
          
          <h3 class="text-xl font-bold text-gray-900 mb-4">Traditionele SEO vormt de basis</h3>
          
          <p class="mb-4">Technische optimalisatie, hoogwaardige content en gezonde autoriteit – dat zijn de pijlers. Google moet je eerst vinden en waarderen. Zonder deze fundamenten heeft AI-optimalisatie geen effect.</p>
          
          <h3 class="text-xl font-bold text-gray-900 mb-4 mt-8">AI-Visibility als nieuwe laag</h3>
          
          <p class="mb-6">Daarbovenop bouw ik <strong>GEO-optimalisatie</strong> (Generative Engine Optimization): structured data, semantische HTML en content die AI-modellen begrijpen en citeren. Zo verschijn je in ChatGPT, Perplexity en Google AI.</p>
          
          <div class="bg-gray-50 border-l-4 p-6 rounded-r-lg" style="border-color: #376eb5;">
            <p class="text-base font-semibold text-gray-900 mb-2">Gericht op groei en blijvende vindbaarheid</p>
            <p class="text-gray-700">Traditionele zoekmachines blijven bestaan. AI-platformen groeien explosief. Jij hebt een strategie nodig die in beide werelden werkt – voor nu én de toekomst.</p>
          </div>
        `,
        image: {
          sourceUrl: 'https://cdn.onlinelabs.nl/wp-content/uploads/2025/11/Imre-Bernath.webp',
          altText: 'Imre Bernáth - SEO & AI visibility specialist bij OnlineLabs Amsterdam'
        },
        imageCaption: 'Imre Bernáth – SEO & AI visibility specialist, <span style="color: #376eb5; font-weight: 600;">OnlineLabs</span>',
        imageCaptionLink: '/auteur/imre-bernath',
        serviceColor: 'green',
        background: 'beige'
      },
      {
        type: 'text_image',
        layout: 'image-right',
        title: 'Voor wie is SEO geschikt?',
        content: `
          <p class="mb-4">SEO is niet voor iedereen – maar als je bedrijf online groei ambieert, klanten zoekt via Google, of concurrentie ervaart in je markt, dan is SEO essentieel voor structurele zichtbaarheid.</p>
          
          <p class="mb-6">Bij OnlineLabs werken we met bedrijven die <strong>klaar zijn voor de volgende stap</strong>: van lokale dienstverleners tot landelijke webshops, van B2B-specialisten tot ambitieuze startups.</p>
          
          <h3 class="text-xl font-bold text-gray-900 mb-4">SEO is geschikt voor jouw bedrijf als:</h3>
          
          <ul class="space-y-3">
            <li><strong>Je wilt groeien zonder advertentiebudget</strong><br/>Structurele vindbaarheid in plaats van betaalde clicks</li>
            <li><strong>Jouw concurrenten scoren hoger in Google</strong><br/>En jij wilt de voorsprong terugwinnen met slimme SEO</li>
            <li><strong>Je diensten of producten online worden gezocht</strong><br/>Maar jouw website haalt niet de zichtbaarheid die het verdient</li>
            <li><strong>Je investeert in content, maar ziet geen resultaat</strong><br/>Technische SEO en structuur ontbreken om impact te maken</li>
            <li><strong>Je wilt future-proof zijn voor AI-zoekmachines</strong><br/>ChatGPT, Perplexity en Google AI worden steeds belangrijker</li>
            <li><strong>Je zoekt een partner, geen zwarte doos</strong><br/>Transparante strategie, meetbare groei, geen loze beloftes</li>
          </ul>

          <p class="mt-6"><strong>Niet geschikt?</strong> Als je alleen quick wins zoekt of binnen een maand resultaat verwacht, dan is SEO waarschijnlijk niet de juiste investering. SEO vraagt commitment – maar levert structurele groei.</p>
        `,
        image: {
          sourceUrl: 'https://cdn.onlinelabs.nl/wp-content/uploads/2025/04/09155129/Online-marketeer-bij-OnlineLabs.webp',
          altText: 'SEO specialist aan het werk bij OnlineLabs Amsterdam'
        },
        serviceColor: 'green',
        background: 'gray'
      }
    ]
  },
  'geo-optimalisatie': {
    title: 'GEO Optimalisatie – Zichtbaar in AI Zoekmachines',
    subtitle: 'AI Visibility',
    description: 'Bereid je voor op de toekomst van zoeken. GEO (Generative Engine Optimization) zorgt ervoor dat jouw bedrijf vindbaar is in ChatGPT, Perplexity, en andere AI-assistenten.',
    heroSection: {
      title: 'GEO Optimalisatie – Zichtbaar in AI Zoekmachines',
      subtitle: 'AI Visibility',
      description: 'Bereid je voor op de toekomst van zoeken. GEO (Generative Engine Optimization) zorgt ervoor dat jouw bedrijf vindbaar is in ChatGPT, Perplexity, en andere AI-assistenten.',
      ctaText: 'Test je AI visibility',
      ctaUrl: 'https://teun.ai',
      secondaryCtaText: 'Neem contact op',
      secondaryCtaUrl: '/contact',
      serviceColor: 'blue'
    },
    pageSections: []
  }
};

// SEO Metadata - Using Rank Math SEO data
export async function generateMetadata({ params }) {
  const { slug } = await params;
  
  // Try WordPress first (bij een fetch-fout alleen terugvallen als er dummy data is)
  let service = CODE_SERVICES[slug] || null;
  if (!service) {
    try {
      service = await getServiceBySlug(slug);
    } catch (error) {
      if (!dummyServiceData[slug]) throw error;
    }
  }

  // Fallback to dummy data
  const fallbackService = dummyServiceData[slug];
  
  const serviceData = service || fallbackService;

  if (!serviceData) {
    return {
      title: 'Service niet gevonden',
    };
  }

  // Use Rank Math SEO data if available
  if (service?.seo) {
    return {
      title: {
        absolute: service.seo.title || service.title
      },
      description: service.seo.description || '',
      alternates: {
        canonical: `/skills/${slug}`,
      },
      openGraph: {
        title: service.seo.openGraph?.title || service.seo.title || service.title,
        description: service.seo.openGraph?.description || service.seo.description,
        images: service.seo.openGraph?.image?.url
          ? [PAGE_OPTIONS[slug]?.ogImageAlt
              ? { url: service.seo.openGraph.image.url, alt: PAGE_OPTIONS[slug].ogImageAlt }
              : service.seo.openGraph.image.url]
          : [],
      },
    };
  }

  // Fallback to page data
  const title = service?.serviceDetails?.heroSection?.title || service?.title || fallbackService?.title || '';
  const description = service?.serviceDetails?.heroSection?.description || service?.serviceDetails?.description || fallbackService?.description || '';

  return {
    title: {
      absolute: `${title} - OnlineLabs`
    },
    description: description,
    alternates: {
      canonical: `/skills/${slug}`,
    },
    openGraph: {
      title: `${title} - OnlineLabs`,
      description: description,
    },
  };
}

// ISR: Revalidate every 24 hours
export const revalidate = 86400;

// Generate static paths
export async function generateStaticParams() {
  // Code-pagina's altijd bij de build renderen, los van WordPress
  const codeParams = Object.keys(CODE_SERVICES).map((slug) => ({ slug }));

  try {
    const services = await getAllServices();

    if (services && services.length > 0) {
      return [
        ...services
          .filter((service) => !CODE_SERVICES[service.slug])
          .map((service) => ({
            slug: service.slug,
          })),
        ...codeParams,
      ];
    }
  } catch (error) {
    console.error('Failed to generate static params:', error);
  }

  // Fallback to known services
  return [
    { slug: 'seo-specialist' },
    { slug: 'geo-optimalisatie' },
    { slug: 'wordpress-specialist' },
    { slug: 'webdesign' },
    { slug: 'website-snelheid' },
    ...codeParams,
  ];
}

// Helper function to extract background value from aliased or regular field
// Some ACF fields return arrays, some return strings
function getBackgroundValue(section, aliasName, fallback = 'white') {
  // Try aliased field first
  let bg = section[aliasName] || section.background;
  
  // If it's an array, take the first value
  if (Array.isArray(bg)) {
    bg = bg[0];
  }
  
  return bg || fallback;
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  
  // Try WordPress first, fallback to dummy data
  let service = null;
  let useWordPress = false;
  const isCodeService = !!CODE_SERVICES[slug];

  if (isCodeService) {
    // Inhoud uit de code, zelfde vorm als het WordPress-antwoord
    service = CODE_SERVICES[slug];
    useWordPress = true;
  } else {
    try {
      service = await getServiceBySlug(slug);
      if (service && service.serviceDetails) {
        useWordPress = true;
        console.log('✅ Using WordPress data for:', slug);
      }
    } catch (error) {
      // Zonder dummy-fallback zou dit notFound() worden en cachet ISR een 404.
      // Gooien laat Next de vorige versie van de pagina blijven serveren.
      if (!dummyServiceData[slug]) throw error;
      console.error('❌ WordPress fetch failed, using dummy data');
    }
  }
  
  // Fallback to dummy data
  if (!useWordPress) {
    service = dummyServiceData[slug];
    console.log('📝 Using dummy data for:', slug);
  }

  if (!service) {
    notFound();
  }

  // Fetch homepage settings for logo slider data
  // Code-pagina's: de logo's zijn optioneel; lukt WordPress niet, dan valt alleen de slider weg
  let homepageSettings = null;
  if (isCodeService) {
    try {
      homepageSettings = await getHomepageSettings();
    } catch (error) {
      homepageSettings = null;
    }
  } else {
    homepageSettings = await getHomepageSettings();
  }
  
  // Prepare logo slider data (used when logo_slider section is in pageSections)
  const logoSliderData = homepageSettings?.logoSlider && homepageSettings.logoSlider.sliderEnabled ? {
    speed: homepageSettings.logoSlider.sliderSpeed || 'normal',
    grayscale: homepageSettings.logoSlider.sliderGrayscale !== false,
    logos: homepageSettings.logoSlider.logos?.map(logo => ({
      name: logo.companyName,
      imageUrl: logo.logoImage?.node?.sourceUrl,
      altText: logo.logoAlt || `${logo.companyName} logo`,
      url: logo.websiteUrl || null
    })) || []
  } : null;

  // Fetch testimonials (used when testimonials section is in pageSections)
  const allTestimonials = isCodeService ? [] : await getTestimonials(100);

  // Extract hero data (WordPress or dummy)
  let heroData;
  let pageSections = [];
  
  if (useWordPress) {
    // WordPress data
    const heroSection = service.serviceDetails.heroSection || {};
    heroData = {
      title: heroSection.title || service.title,
      subtitle: heroSection.subtitle || '',
      description: heroSection.description || '',
      ctaText: heroSection.ctaText || 'Neem contact op',
      ctaUrl: heroSection.ctaurl || '/contact',
      secondaryCtaText: heroSection.secondaryCtaText || '',
      secondaryCtaUrl: heroSection.secondaryctaurl || '',
      note: heroSection.note || '', // korte regel onder de intro (alleen code-pagina's)
      serviceColor: 'green'
    };
    pageSections = service.serviceDetails.pageSections || [];
    if (FAQ_APPENDS[slug]) {
      const extra = FAQ_APPENDS[slug];
      pageSections = pageSections.map((s) => (s.faqItems ? {
        ...s,
        faqItems: s.faqItems.map((f) => (extra[f.question?.trim()] ? { ...f, answer: `${(f.answer || '').trim()}\n${extra[f.question.trim()]}` } : f)),
      } : s));
    }
  } else {
    // Dummy data
    heroData = service.heroSection;
    pageSections = service.pageSections || [];
  }

  // Process JSON-LD from Rank Math: replace WordPress URLs with production URLs
  const processedJsonLd = service?.seo?.jsonLd?.raw 
    ? replaceWpUrls(service.seo.jsonLd.raw)
        .replace(/<script[^>]*>/gi, '')
        .replace(/<\/script>/gi, '')
        .trim()
    : null;

  // Extract FAQ section from pageSections for schema
  const faqSection = pageSections.find(
    s => s.__typename === 'ServiceDetailsPageSectionsFaqLayout' || s.type === 'faq'
  );

  // Build FAQ Schema from ACF data
  const faqSchema = faqSection?.faqItems?.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqSection.faqItems.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer?.replace(/<[^>]*>/g, '') || '' // Strip HTML
      }
    }))
  } : null;

  // Build BreadcrumbList Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": SITE_URL
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Skills",
        "item": `${SITE_URL}/skills`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": heroData.title?.split('–')[0]?.trim() || heroData.title,
        "item": `${SITE_URL}/skills/${slug}`
      }
    ]
  };

  // Build Service Schema
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": heroData.title,
    "description": heroData.description?.replace(/\n/g, ' ').substring(0, 300) || '',
    "url": `${SITE_URL}/skills/${slug}`,
    "provider": {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      "name": "OnlineLabs",
      "url": SITE_URL,
      "logo": "https://cdn.onlinelabs.nl/wp-content/uploads/2025/01/18075444/OnlineLabs-logo.png",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Herengracht 221",
        "addressLocality": "Amsterdam",
        "postalCode": "1016 BG",
        "addressCountry": "NL"
      },
      "telephone": "+31-20-820-2022",
      "email": "hallo@onlinelabs.nl"
    },
    "areaServed": {
      "@type": "Country",
      "name": "Netherlands"
    },
    "serviceType": heroData.title?.split('–')[0]?.trim() || heroData.title
  };

  // Pagina's met schemaGraph: één @graph met WebPage, BreadcrumbList, Service en FAQPage,
  // verwijzend naar de Organization en WebSite die Rank Math op de homepage uitgeeft.
  const pageOptions = PAGE_OPTIONS[slug] || {};
  const pageUrl = `${SITE_URL}/skills/${slug}`;
  const serviceName = service.title || heroData.title;
  const schemaGraph = pageOptions.schemaGraph ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        "url": pageUrl,
        "name": service.seo?.title || serviceName,
        "description": service.seo?.description || undefined,
        "inLanguage": "nl-NL",
        "isPartOf": { "@id": `${SITE_URL}/#website` },
        "breadcrumb": { "@id": `${pageUrl}#breadcrumb` },
        "mainEntity": { "@id": `${pageUrl}#service` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
          { "@type": "ListItem", "position": 2, "name": "Skills", "item": `${SITE_URL}/skills` },
          { "@type": "ListItem", "position": 3, "name": serviceName, "item": pageUrl }
        ]
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        "name": serviceName,
        "serviceType": serviceName,
        "description": toPlainText(service.serviceDetails?.description) || toPlainText(heroData.description),
        "url": pageUrl,
        "areaServed": { "@type": "Country", "name": "Nederland" },
        "provider": { "@id": `${SITE_URL}/#organization` },
        ...(service.serviceDetails?.offer ? {
          "offers": {
            "@type": "Offer",
            "price": service.serviceDetails.offer.price,
            "priceCurrency": service.serviceDetails.offer.priceCurrency,
            "description": service.serviceDetails.offer.description,
            ...(service.serviceDetails.offer.minPrice ? {
              "priceSpecification": {
                "@type": "PriceSpecification",
                "minPrice": service.serviceDetails.offer.minPrice,
                "priceCurrency": service.serviceDetails.offer.priceCurrency,
                "valueAddedTaxIncluded": false
              }
            } : {})
          }
        } : {})
      },
      ...(faqSection?.faqItems?.length > 0 ? [{
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        "isPartOf": { "@id": `${pageUrl}#webpage` },
        "mainEntity": faqSection.faqItems.map(faq => ({
          "@type": "Question",
          "name": toPlainText(faq.question),
          "acceptedAnswer": { "@type": "Answer", "text": toPlainText(faq.answer) }
        }))
      }] : [])
    ]
  } : null;

  return (
    <div>
      {/* Hero Section */}
      <ServiceHero 
        title={heroData.title}
        subtitle={heroData.subtitle}
        description={heroData.description}
        ctaText={heroData.ctaText}
        ctaUrl={heroData.ctaUrl}
        secondaryCtaText={heroData.secondaryCtaText}
        secondaryCtaUrl={heroData.secondaryCtaUrl}
        serviceColor={heroData.serviceColor || "green"}
        plainEyebrow={!!pageOptions.plainEyebrow}
        showTrust={!pageOptions.hideHeroTrust}
        showScrollHint={!pageOptions.hideHeroTrust}
        plainButtons={!!pageOptions.plainHeroButtons}
      >
        {heroData.note && (
          <p className="text-base lg:text-lg font-semibold text-gray-900 -mt-4 mb-10">{heroData.note}</p>
        )}
      </ServiceHero>

      {/* Publieke beveiligingsscan direct onder de hero (alleen als de scan aan staat) */}
      {pageOptions.scanBlock && SCAN_ENABLED && <SecurityScanBlock />}

      {/* Flexible Content - Page Sections */}
      {pageSections && pageSections.length > 0 ? (
        pageSections.map((section, index) => {
          // WordPress: Check __typename
          // Dummy: Check type
          const sectionType = section.__typename || section.type;

          // Text + Image Section
          // FIX: Only pass video if mediaType is explicitly 'video'
          if (sectionType === 'ServiceDetailsPageSectionsTextImageLayout' || sectionType === 'text_image') {
            return (
              <TextImageSection
                key={index}
                id={section.anchorId || pageOptions.anchors?.[section.title]}
                layout={section.layout || 'image-left'}
                subheading={section.subheading}
                variant={section.variant || section.mediaVariant || 'photo'}
                title={section.title}
                content={section.content}
                image={section.image?.node ? {
                  sourceUrl: section.image.node.sourceUrl,
                  altText: section.image.node.altText,
                  width: section.image.node.mediaDetails?.width,
                  height: section.image.node.mediaDetails?.height
                } : section.image}
                video={section.mediaType === 'video' ? {
                  webm: section.videoWebm?.node?.mediaItemUrl,
                  mp4: section.videoMp4?.node?.mediaItemUrl
                } : section.video}
                serviceColor="green"
                background={getBackgroundValue(section, 'background', 'white')}
                imageCaption={section.imageCaptionKey === 'rapport-pagina-1' ? <RapportBijschrift /> : section.imageCaption}
                imageCaptionLink={section.imageCaptionLink}
                showScrollArrow={!pageOptions.hideScrollArrows}
              >
                {section.button && (
                  <a
                    href={section.button.url}
                    className="inline-flex items-center justify-center w-full sm:w-auto whitespace-nowrap px-6 sm:px-8 py-4 bg-[#376eb5] text-white font-semibold text-base sm:text-lg rounded-xl hover:bg-[#2d5a94] transition-colors"
                  >
                    {section.button.text}
                  </a>
                )}
                {section.form === 'voorbeeldrapport' && <VoorbeeldrapportForm />}
              </TextImageSection>
            );
          }

          // GEO Tool Section
          if (sectionType === 'ServiceDetailsPageSectionsGeoToolLayout' || sectionType === 'geo_tool') {
            return (
              <GEOToolSection
                key={index}
                background={getBackgroundValue(section, 'geoToolBackground', 'beige')}
              />
            );
          }

          // Process Section
          if (sectionType === 'ServiceDetailsPageSectionsProcessSectionLayout' || sectionType === 'process') {
            return (
              <ProcessSection
                key={index}
                background={getBackgroundValue(section, 'processBackground', 'white')}
                serviceSlug={slug}
              />
            );
          }

          // Services List Section
          if (sectionType === 'ServiceDetailsPageSectionsServicesListLayout' || sectionType === 'services_list') {
            // Tabs met teksten uit een clientmodule (één keer in de HTML)
            if (section.clientTabs === 'website-beveiliging') {
              return (
                <WebsiteBeveiligingTabs
                  key={index}
                  id={section.anchorId}
                  background={getBackgroundValue(section, 'servicesListBackground', 'beige')}
                />
              );
            }
            return (
              <ServicesListSection
                key={index}
                background={getBackgroundValue(section, 'servicesListBackground', 'beige')}
                {...(section.services ? {
                  // Code-pagina's geven eigen titel, intro en onderdelen mee
                  title: section.title,
                  subtitle: section.subtitle,
                  services: section.services,
                  id: pageOptions.anchors?.[section.title],
                  checkIcons: !pageOptions.plainLists,
                  detailsHeading: section.detailsHeading || null,
                  stableHeight: !!section.stableHeight,
                  footer: section.footerHtml ? (
                    <p
                      className="text-lg text-gray-600 leading-relaxed [&_a]:text-[#376eb5] [&_a]:font-medium hover:[&_a]:underline"
                      dangerouslySetInnerHTML={{ __html: section.footerHtml }}
                    />
                  ) : null,
                } : {})}
              />
            );
          }

          // FAQ Section
          if (sectionType === 'ServiceDetailsPageSectionsFaqLayout' || sectionType === 'faq') {
            return (
              <FAQSection
                key={index}
                title={section.title || 'Veelgestelde vragen'}
                subtitle={section.subtitle || 'FAQ'}
                faqs={section.faqItems || section.faqs || []}
                background={getBackgroundValue(section, 'faqBackground', 'white')}
              />
            );
          }

          // CTA Section
          if (sectionType === 'ServiceDetailsPageSectionsCtaLayout' || sectionType === 'cta') {
            return (
              <CTASection
                key={index}
                title={section.title}
                description={section.description}
                primaryButton={{ 
                  text: section.buttonText || 'Neem contact op', 
                  url: section.buttonUrl || '/contact' 
                }}
                variant={section.variant || 'primary'}
                showTrust={!pageOptions.hideCtaTrust}
              />
            );
          }

          // Pricing Section
          if (sectionType === 'ServiceDetailsPageSectionsPricingLayout' || sectionType === 'pricing') {
            return (
              <PricingSection
                key={index}
                title={section.title}
                subtitle={section.subtitle}
                description={section.description}
                packages={section.packages}
                background={getBackgroundValue(section, 'pricingBackground', 'white')}
                serviceSlug={slug}
              />
            );
          }

          // Tech Stack / Vibe Coding Section
          if (sectionType === 'ServiceDetailsPageSectionsTechStackLayout' || sectionType === 'tech_stack') {
            return (
              <TechStackSection
                key={index}
                badge={section.badge}
                title={section.title}
                description={section.description}
                features={section.features}
                background={getBackgroundValue(section, 'techStackBackground', 'beige')}
                ctaText={section.ctaText}
                ctaUrl={section.ctaUrl}
              />
            );
          }

          // Websites Gallery Section
          if (sectionType === 'ServiceDetailsPageSectionsWebsitesGalleryLayout' || sectionType === 'websites_gallery') {
            return (
              <WebsitesGallery
                key={index}
                title={section.title}
                subtitle={section.subtitle}
                websites={section.websites?.map((website, idx) => ({
                  id: idx + 1,
                  title: website.title || '',
                  clientName: website.clientName || '',
                  featuredImage: website.image?.node || null,
                  websiteUrl: website.websiteUrl || '',
                })) || []}
              />
            );
          }

          // Logo Slider Section
          if (sectionType === 'ServiceDetailsPageSectionsLogoSliderLayout' || sectionType === 'logo_slider') {
            // Only render if we have logos
            if (!logoSliderData || logoSliderData.logos.length === 0) {
              return null;
            }
            return (
              <LogoSlider
                key={index}
                title={section.title || 'Vertrouwd door toonaangevende bedrijven'}
                logos={logoSliderData.logos}
                speed={logoSliderData.speed}
                grayscale={logoSliderData.grayscale}
                background={getBackgroundValue(section, 'logoSliderBackground', 'white')}
              />
            );
          }

          // Testimonials Section
          if (sectionType === 'ServiceDetailsPageSectionsTestimonialsLayout' || sectionType === 'testimonials') {
            // Limit testimonials if specified
            const limit = section.limit || 100;
            const limitedTestimonials = allTestimonials.slice(0, limit);
            
            if (!limitedTestimonials || limitedTestimonials.length === 0) {
              return null;
            }
            return (
              <TestimonialsSection
                key={index}
                testimonials={limitedTestimonials}
                title={section.title}
                subtitle={section.subtitle}
                background={getBackgroundValue(section, 'testimonialsBackground', 'gray')}
              />
            );
          }

          // AI Results Gallery Section
          if (sectionType === 'ServiceDetailsPageSectionsAiResultsGalleryLayout' || sectionType === 'ai_results_gallery') {
            // Only render if we have results
            if (!section.aiResults || section.aiResults.length === 0) {
              return null;
            }
            return (
              <AIresultsGallery
                key={index}
                title={section.title || 'Onze klanten in ChatGPT'}
                subtitle={section.subtitle || 'Resultaten'}
                intro={section.intro || 'Dit is waar we voor werken: jouw merk als aanbevolen antwoord in AI.'}
                results={section.aiResults.map((result, idx) => ({
                  title: result.title || '',
                  prompt: result.prompt || '',
                  chatgptUrl: result.chatgpturl || '',
                  image: result.image?.node ? {
                    sourceUrl: result.image.node.sourceUrl,
                    altText: result.image.node.altText || result.title
                  } : null
                }))}
                background={getBackgroundValue(section, 'aiResultsBackground', 'beige')}
              />
            );
          }

          return null;
        })
      ) : (
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-6 text-center">
            <p className="text-gray-600 text-lg">
              📝 Geen page sections ingesteld voor deze service
            </p>
          </div>
        </section>
      )}

      {/* Website Calculator - alleen voor website-laten-maken */}
      {slug === 'website-laten-maken' && (
        <section className="py-16 lg:py-20" style={{ backgroundColor: '#FAFAF8' }}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="text-center mb-10">
              <span className="inline-block px-4 py-1.5 bg-[#376eb5]/10 text-[#376eb5] text-sm font-medium rounded-full mb-4">
                Prijscalculator
              </span>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Bereken je website investering
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Krijg binnen 2 minuten een realistische prijsindicatie. Geen verrassingen, wel direct inzicht.
              </p>
            </div>
            <WebsiteCalculator />
          </div>
        </section>
      )}

      {schemaGraph ? (
        /* Eén @graph voor pagina's met schemaGraph */
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
        />
      ) : (
        <>
          {/* BreadcrumbList Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
          />

          {/* Service Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
          />

          {/* FAQ Schema from ACF */}
          {faqSchema && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
          )}
        </>
      )}
    </div>
  );
}