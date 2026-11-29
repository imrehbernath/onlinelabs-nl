'use client';

import ServicesListSection from './ServicesListSection';
import tabs from '@/app/data/websiteBeveiligingTabs';

/**
 * Tabs "Wat we controleren en oplossen." van /skills/website-beveiliging.
 * De teksten komen uit een clientmodule en worden één keer gerenderd (singleSource), zodat elke tekst
 * maar één keer in de HTML staat: niet dubbel voor mobiel en desktop, en niet ook in de serverpayload.
 */
export default function WebsiteBeveiligingTabs({ id, background = 'beige' }) {
  return (
    <ServicesListSection
      id={id}
      background={background}
      title={tabs.title}
      subtitle={tabs.subtitle}
      services={tabs.services}
      detailsHeading={tabs.detailsHeading}
      checkIcons={false}
      singleSource
      footer={tabs.footerHtml ? (
        <div
          className="space-y-2 text-lg text-gray-600 leading-relaxed [&_a]:text-[#376eb5] [&_a]:font-medium hover:[&_a]:underline"
          dangerouslySetInnerHTML={{ __html: tabs.footerHtml }}
        />
      ) : null}
    />
  );
}
