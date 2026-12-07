import { Metadata } from 'next';
import Image from 'next/image';
import { getCmsContent } from '@/lib/cms';
import { JsonLd, breadcrumbList, personChefPaul } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Chef Paul Silletta',
  description: "Chef Paul Silletta runs Melting Moments Catering and Guido's Gourmet in Victoria, BC. He has cooked for weddings and events for 17 years.",
  openGraph: {
    url: '/chef-paul',
    siteName: 'Melting Moments Catering',
    locale: 'en_CA',
    type: 'website',
    images: [{ url: '/og/og-chef.jpg', width: 1200, height: 630, alt: 'Chef Paul Silletta in the kitchen, with copper pans and a heat lamp behind him' }],
  },
}

export const revalidate = 300;

export default async function ChefPaul() {
  const cms = await getCmsContent();

  const heading = cms('chef_paul_heading', 'Chef Paul\nSilletta');
  const intro = cms('chef_paul_intro', 'Paul cooks from family recipes, most of them Italian. Over the years he has added dishes from other cuisines, including Southwest cooking.');
  const bio = cms('chef_paul_bio', 'He has run the kitchen for 17 years and still plans every menu himself. Catering clients meet with him for the consultation and the tasting.');

  return (
    <div>
      <JsonLd data={personChefPaul()} />
      <JsonLd data={breadcrumbList([{ name: 'Home', path: '/' }, { name: 'Chef Paul Silletta', path: '/chef-paul' }])} />
      <header className="container" style={{ paddingTop: 'calc(80px + 3vw)', paddingBottom: 'clamp(4rem, 10vw, 8rem)' }}>
        <div className="menu-index" style={{ marginBottom: '2rem' }}>About</div>
        <h1 className="haus-display" style={{ maxWidth: '900px', position: 'relative', zIndex: 2, whiteSpace: 'pre-line', textTransform: 'uppercase' }}>
          {heading}
        </h1>
        
        <div className="about-header-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) 1fr', gap: '4rem', marginTop: 'clamp(4rem, 8vw, 8rem)' }}>
          <div className="shape-editorial-tall" style={{ width: '100%', aspectRatio: '3/4', position: 'relative' }}>
            <Image src="/chef_plating_sauce.webp" alt="Chef Paul finishing a plate with red wine reduction" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} priority />
          </div>
          
          <div style={{ paddingBottom: '4rem' }}>
            <p style={{ fontSize: 'var(--text-secondary)', fontFamily: 'var(--font-serif)', lineHeight: 1.2, letterSpacing: '-0.02em', marginBottom: '2rem' }}>
              {intro}
            </p>
            <p style={{ fontSize: 'var(--text-body)', opacity: 0.8, lineHeight: 1.6 }}>
              {bio}
            </p>
          </div>
        </div>
      </header>
    </div>
  );
}
