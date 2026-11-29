'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';

export default function ServicesListSection({ 
  title = "SEO-diensten die we aanbieden",
  subtitle = "Vanuit Amsterdam zorgen we voor SEO-groei in Nederland en daarbuiten.",
  services = [],
  background = 'beige',
  id = undefined,
  checkIcons = true, // false: een rustig bolletje in plaats van een vinkje voor de lijstpunten
  footer = null, // optionele regel onder de tabs, bijvoorbeeld een link
  detailsHeading = null, // optioneel kopje boven de lijstpunten, bijv. "Wat we controleren"
  stableHeight = false, // true: rechterpaneel zo hoog als de langste tab, zodat het niet verspringt
  singleSource = false // true: elke tekst één keer in de HTML; CSS wisselt tussen accordeon (mobiel) en tabs (desktop)
}) {
  
  const backgroundClasses = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    beige: 'bg-[#FAFAF8]'
  };

  const bgClass = backgroundClasses[background] || backgroundClasses.beige;

  const defaultServices = [
    {
      id: 1,
      title: 'SEO Audit',
      description: 'Onze experts doen uitgebreid onderzoek naar de huidige SEO-prestaties van jouw website. We kijken naar techniek, content, structuur én AI-zichtbaarheid. Met de SEO audit als uitgangspunt ontwikkelen we een strategie waarmee we jouw doelen bereiken.',
      details: [
        'Technische analyse (Core Web Vitals, indexering, crawlability)',
        'Content audit & keyword gap analyse',
        'Concurrentieonderzoek & marktpositie',
        'AI-visibility check (ChatGPT, Perplexity, Google AI)',
        'Structured data implementatie assessment',
        'Health score streven naar 100% (Ahrefs Site Audit)'
      ]
    },
    {
      id: 2,
      title: 'Keyword Onderzoek',
      description: 'Onze experts beginnen met een zoekwoordenonderzoek waarin we niet alleen naar Google kijken, maar ook naar hoe mensen zoeken in AI-platformen. We analyseren zoekintentie, zoekvolume en concurrentie om de beste zoekwoorden voor jouw bedrijf te vinden.',
      details: [
        'Search intent analyse (informational, navigational, transactional)',
        'Long-tail keyword opportuniteiten',
        'Zoekvolume & concurrentie analyse',
        'AI-platform keyword research (ChatGPT, Perplexity)',
        'Semantische keyword clusters',
        'Featured Snippets & "People Also Ask" targeting'
      ]
    },
    {
      id: 3,
      title: 'On-page SEO',
      description: 'Voor goede rankings in Google is on-page optimalisatie essentieel. Onze SEO-experts zorgen ervoor dat zoekmachines én AI-modellen begrijpen waar jouw pagina\'s over gaan. We optimaliseren volgens de laatste richtlijnen zonder te veel te optimaliseren.',
      details: [
        'Meta titles & descriptions optimalisatie',
        'Heading structuur (H1-H6) & semantische HTML',
        'Internal linking strategie',
        'Image optimization (alt tags, compression)',
        'Content optimization voor Google én AI',
        'URL structuur & breadcrumb optimalisatie'
      ]
    },
    {
      id: 4,
      title: 'Technische SEO',
      description: 'Als een website technisch niet in orde is, zorgt dit voor slechte vindbaarheid. We scannen en analyseren jouw website volledig op technische problemen en lossen deze direct op. Core Web Vitals, snelheid en crawlability staan centraal.',
      details: [
        'Core Web Vitals optimalisatie (LCP, FID, CLS)',
        'Site speed & performance optimization',
        'Mobile-first & responsive design check',
        'Crawl budget management',
        'XML sitemaps & robots.txt configuratie',
        'HTTPS, canonicals & redirect management'
      ]
    },
    {
      id: 5,
      title: 'Structured Data & AI-Leesbare Content',
      description: 'Content die potentiële klanten niet kunnen vinden, mist zijn doel. We zorgen voor content die relevant is voor bezoekers, zoekmachines én AI-platformen. Structured data en semantische markup maken jouw content begrijpelijk voor AI-modellen.',
      details: [
        'Schema.org markup implementatie',
        'AI-leesbare content structuur',
        'Content optimalisatie voor AI-citaties (GEO)',
        'Semantische HTML voor betere context',
        'Knowledge Graph optimalisatie',
        'Rich Results & Featured Snippets targeting'
      ]
    },
    {
      id: 6,
      title: 'SEO Strategie',
      description: 'Elk bedrijf heeft een toekomstgerichte SEO-strategie nodig. We helpen met een goede sitestructuur, efficiënte keyword targeting en strategie die werkt in Google én AI-platformen. Google verandert voortdurend, maar wij zorgen dat jouw strategie altijd up-to-date blijft.',
      details: [
        'Strategische sitestructuur & informatie-architectuur',
        'Keyword targeting & content roadmap',
        'Link building & digital PR strategie',
        'Internationale SEO & hreflang setup',
        'AI-visibility strategie (GEO)',
        'Maandelijkse monitoring & bijsturing'
      ]
    }
  ];

  const displayServices = services.length > 0 ? services : defaultServices;
  const [activeService, setActiveService] = useState(displayServices[0]);
  const [hoveredService, setHoveredService] = useState(null);
  const [expandedAccordion, setExpandedAccordion] = useState(displayServices[0]?.id || null);

  const toggleAccordion = (serviceId) => {
    setExpandedAccordion(expandedAccordion === serviceId ? null : serviceId);
  };

  // Rechterpaneel van een dienst (desktop)
  // ---- singleSource: één knop en één paneel per dienst, layout met CSS ----
  // Mobiel: kaarten met een openklapbaar paneel. Desktop (lg): de wrapper is 'display: contents', zodat knoppen
  // links in rij 1..n staan en alle panelen rechts op dezelfde plek over rij 1..n+1 (hoogte van de langste).
  const [active, setActive] = useState(displayServices[0]?.id ?? null);
  useEffect(() => {
    if (!singleSource) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    // Op desktop is er altijd een tab actief
    const fix = () => { if (mq.matches) setActive((a) => (a === null ? displayServices[0]?.id ?? null : a)); };
    fix();
    mq.addEventListener('change', fix);
    return () => mq.removeEventListener('change', fix);
  }, [singleSource, displayServices]);
  const selectService = (serviceId) => {
    const desktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    setActive((a) => (desktop ? serviceId : a === serviceId ? null : serviceId));
  };

  const renderPanel = (s) => (
            <div className="bg-[#FAFAF8] border-2 border-gray-200 rounded-2xl p-8 lg:p-10 h-full min-h-[500px] flex flex-col">
              
              {/* Service Title */}
              <h3 className="font-serif text-2xl lg:text-3xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                {s.title}
              </h3>

              {/* Description */}
              <p className="text-lg lg:text-xl text-gray-600 leading-relaxed mb-8">
                {s.description}
              </p>

              {/* Details List */}
              {s.details && s.details.length > 0 && (
                <div className="space-y-4 flex-grow">
                  {detailsHeading && (
                    <h4 className="text-lg lg:text-xl font-semibold text-gray-900">{detailsHeading}</h4>
                  )}
                  <ul className="space-y-3">
                    {s.details.map((detail, index) => (
                      <li key={index} className="flex items-start gap-3">
                        {checkIcons ? (
                        <svg className="w-6 h-6 text-[#376eb5] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        ) : (
                        <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#376eb5] flex-shrink-0 mt-3" />
                        )}
                        <span className="text-gray-700 text-base lg:text-lg leading-relaxed">
                          {detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
  );

  if (singleSource) {
    const n = displayServices.length;
    return (
      <section id={id} className={`py-16 lg:py-24 ${bgClass}${id ? ' scroll-mt-24' : ''}`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="font-serif text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>

          <div
            className="space-y-3 max-w-3xl mx-auto lg:space-y-0 lg:max-w-7xl lg:grid lg:grid-cols-12 lg:gap-x-8 lg:gap-y-3"
            style={{ gridTemplateRows: `repeat(${n}, min-content) 1fr` }}
          >
            {displayServices.map((service, index) => {
              const isActive = active === service.id;
              const panelId = `${id || 'diensten'}-paneel-${service.id}`;
              return (
                <div key={service.id} className="bg-white rounded-xl shadow-md overflow-hidden lg:contents">
                  <button
                    type="button"
                    onClick={() => selectService(service.id)}
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    style={{ gridRow: `${index + 1}` }}
                    className={`group w-full text-left p-5 lg:p-6 transition-all duration-300 relative overflow-hidden lg:col-start-1 lg:col-span-5 lg:rounded-xl ${
                      isActive
                        ? 'bg-[#376eb5] text-white lg:shadow-xl'
                        : 'text-gray-900 hover:bg-gray-50 lg:bg-white lg:shadow-md lg:hover:shadow-lg'
                    }`}
                  >
                    {!isActive && (
                      <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#376eb5]/0 via-[#376eb5]/5 to-[#376eb5]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    )}
                    <div className="relative flex items-center justify-between gap-4">
                      <span className="font-semibold text-lg lg:text-xl">{service.title}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`lg:hidden flex-shrink-0 w-5 h-5 transition-transform duration-300 ${isActive ? 'rotate-180 text-white' : 'text-gray-400'}`}
                      />
                      <ArrowUpRight
                        aria-hidden="true"
                        strokeWidth={2.5}
                        className={`hidden lg:block flex-shrink-0 transition-all duration-300 ${
                          isActive ? 'w-7 h-7 text-white' : 'w-6 h-6 text-gray-400 group-hover:w-7 group-hover:h-7 group-hover:text-[#376eb5] group-hover:translate-x-1 group-hover:-translate-y-1'
                        }`}
                      />
                    </div>
                  </button>

                  <div
                    id={panelId}
                    aria-hidden={!isActive}
                    style={{ gridRow: `1 / span ${n + 1}` }}
                    className={`lg:col-start-6 lg:col-span-7 ${isActive ? '' : 'hidden lg:block lg:invisible'}`}
                  >
                    <div className="p-5 pt-0 border-t border-gray-100 lg:border-2 lg:border-gray-200 lg:bg-[#FAFAF8] lg:rounded-2xl lg:p-10 lg:h-full lg:min-h-[500px] lg:flex lg:flex-col">
                      <h3 className="hidden lg:block font-serif text-2xl lg:text-3xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                        {service.title}
                      </h3>
                      <p className="text-base lg:text-xl text-gray-600 leading-relaxed mb-5 pt-5 lg:pt-0 lg:mb-8">
                        {service.description}
                      </p>
                      {service.details && service.details.length > 0 && (
                        <div className="lg:space-y-4 lg:flex-grow">
                          {detailsHeading && (
                            <h4 className="text-base lg:text-xl font-semibold text-gray-900 mb-3 lg:mb-0">{detailsHeading}</h4>
                          )}
                          <ul className="space-y-2 lg:space-y-3">
                            {service.details.map((detail, i) => (
                              <li key={i} className="flex items-start gap-2 lg:gap-3">
                                {checkIcons ? (
                                  <svg className="w-5 h-5 lg:w-6 lg:h-6 text-[#376eb5] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <span aria-hidden="true" className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-[#376eb5] flex-shrink-0 mt-2.5 lg:mt-3" />
                                )}
                                <span className="text-gray-700 text-sm lg:text-lg leading-relaxed">{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {footer && (
            <div className="max-w-7xl mx-auto mt-10 lg:mt-12 text-center">
              {footer}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={`py-16 lg:py-24 ${bgClass}${id ? ' scroll-mt-24' : ''}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="font-serif text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Mobile Accordion (< 1024px) */}
        <div className="lg:hidden space-y-3 max-w-3xl mx-auto">
          {displayServices.map((service) => {
            const isExpanded = expandedAccordion === service.id;
            
            return (
              <div key={service.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                <button
                  onClick={() => toggleAccordion(service.id)}
                  className={`w-full text-left p-5 transition-all duration-300 ${
                    isExpanded ? 'bg-[#376eb5] text-white' : 'text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-lg">
                      {service.title}
                    </span>
                    <ChevronDown 
                      className={`flex-shrink-0 w-5 h-5 transition-transform duration-300 ${
                        isExpanded ? 'rotate-180 text-white' : 'text-gray-400'
                      }`}
                    />
                  </div>
                </button>
                
                {/* Accordion Content */}
                <div 
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="p-5 pt-0 border-t border-gray-100">
                    <p className="text-base text-gray-600 leading-relaxed mb-5 pt-5">
                      {service.description}
                    </p>
                    
                    {detailsHeading && service.details && service.details.length > 0 && (
                      <h4 className="text-base font-semibold text-gray-900 mb-3">{detailsHeading}</h4>
                    )}
                    {service.details && service.details.length > 0 && (
                      <ul className="space-y-2">
                        {service.details.map((detail, index) => (
                          <li key={index} className="flex items-start gap-2">
                            {checkIcons ? (
                            <svg className="w-5 h-5 text-[#376eb5] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            ) : (
                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#376eb5] flex-shrink-0 mt-2.5" />
                            )}
                            <span className="text-gray-700 text-sm leading-relaxed">
                              {detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Tabs Layout (≥ 1024px) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
          
          {/* LEFT: Services Tabs */}
          <div className="lg:col-span-5 space-y-3">
            {displayServices.map((service) => {
              const isActive = activeService.id === service.id;
              const isHovered = hoveredService === service.id;
              
              return (
                <button
                  key={service.id}
                  onClick={() => setActiveService(service)}
                  onMouseEnter={() => setHoveredService(service.id)}
                  onMouseLeave={() => setHoveredService(null)}
                  className={`w-full text-left p-6 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                    isActive 
                      ? 'bg-[#376eb5] text-white shadow-xl' 
                      : 'bg-white text-gray-900 hover:bg-gray-50 shadow-md hover:shadow-lg'
                  }`}
                >
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-[#376eb5]/0 via-[#376eb5]/5 to-[#376eb5]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  )}
                  
                  <div className="relative flex items-center justify-between gap-4">
                    <span className="font-semibold text-lg lg:text-xl">
                      {service.title}
                    </span>
                    
                    <ArrowUpRight 
                      className={`flex-shrink-0 transition-all duration-300 ${
                        isActive 
                          ? 'w-7 h-7 text-white translate-x-0 translate-y-0' 
                          : isHovered
                            ? 'w-7 h-7 text-[#376eb5] translate-x-1 -translate-y-1'
                            : 'w-6 h-6 text-gray-400'
                      }`}
                      strokeWidth={2.5}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Active Service Details */}
          <div className="lg:col-span-7">
            {stableHeight ? (
              // Alle panelen op dezelfde plek in één grid-cel: de hoogte is die van de langste, alleen de actieve is zichtbaar
              <div className="grid h-full">
                {displayServices.map((service) => {
                  const isActive = activeService.id === service.id;
                  return (
                    <div key={service.id} aria-hidden={!isActive} className={`[grid-area:1/1] ${isActive ? '' : 'invisible'}`}>
                      {renderPanel(service)}
                    </div>
                  );
                })}
              </div>
            ) : renderPanel(activeService)}
          </div>
        </div>

        {footer && (
          <div className="max-w-7xl mx-auto mt-10 lg:mt-12 text-center">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}