import { Site } from '@/components/Site';
import { site } from '@/content/site';

export default function Page() {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name.join(' '),
    jobTitle: site.about.role,
    url: site.url,
    worksFor: { '@type': 'Organization', name: site.jobs[0].company },
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    sameAs: Object.values(site.links).filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Site />
    </>
  );
}
