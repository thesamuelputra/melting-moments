import { Metadata } from 'next';
import Image from 'next/image';
import { getCmsContent } from '@/lib/cms';
import { JsonLd, breadcrumbList } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Melting Moments is a catering kitchen in Esquimalt, BC, run by Chef Paul Silletta since 2009. We cook from scratch with Vancouver Island ingredients.',
  openGraph: {
    url: '/about',
    siteName: 'Melting Moments Catering',
    locale: 'en_CA',
    type: 'website',
    description: 'A catering kitchen in Esquimalt, BC, run by Chef Paul Silletta since 2009.',
    images: [{ url: '/og/og-about.jpg', width: 1200, height: 630, alt: 'Copper pots hanging above the range in the Melting Moments kitchen' }],
  },
}

export const revalidate = 300;

export default async function About() {
  const cms = await getCmsContent();

  const headerIndex = cms('about_header_index', 'About');
  const headerTitle = cms('about_header_title', 'Melting\nMoments');
  const tagline = cms('about_header_tagline', 'A catering kitchen in Esquimalt, run by Chef Paul Silletta since 2009.');
  const headerBody = cms('about_header_body', 'We started in a family kitchen in Victoria and still cook everything from scratch. We plan a new menu for each event.');
  const philIndex = cms('about_philosophy_index', 'Sourcing');
  const philTitle = cms('about_philosophy_title', 'Local\ningredients');
  const philTagline = cms('about_philosophy_tagline', 'We buy from farms on Vancouver Island and from independent suppliers.');
  const philBody = cms('about_philosophy_body', 'Menus change with the seasons, so what we cook depends on what the farms have at the time of your event.');

  return (
    <div>
      <JsonLd data={breadcrumbList([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }])} />
      <header className="container" style={{ paddingTop: 'calc(80px + 3vw)', paddingBottom: 'clamp(2rem, 4vw, 3rem)' }}>
        <div className="menu-index" style={{ marginBottom: '2rem' }}>{headerIndex}</div>
        <h1 className="haus-display" style={{ maxWidth: '900px', position: 'relative', zIndex: 2, textTransform: 'uppercase' }}>
          {headerTitle.split('\n').map((line, i) => (
            <span key={i}>{line}{i < headerTitle.split('\n').length - 1 && <br />}</span>
          ))}
        </h1>
        
        <div className="about-header-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginTop: '-5vw', alignItems: 'end' }}>
          <div className="shape-editorial-tall" style={{ width: '100%', aspectRatio: '3/4', zIndex: 1, position: 'relative' }}>
            <Image src="/chef_plating_sauce.webp" alt="Chef plating with red wine reduction" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} priority />
          </div>
          
          <div style={{ paddingBottom: '4rem' }}>
            <p style={{ fontSize: 'var(--text-secondary)', fontFamily: 'var(--font-serif)', lineHeight: 1.1, letterSpacing: '-0.02em', maxWidth: '400px', marginBottom: '2rem' }}>
              {tagline}
            </p>
            <p style={{ fontSize: 'var(--text-body)', opacity: 0.7, maxWidth: '350px' }}>
              {headerBody}
            </p>
          </div>
        </div>
      </header>

      <section className="haus-block-container" style={{ overflow: 'hidden', marginTop: 'clamp(2rem, 4vw, 4rem)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '4rem', position: 'relative' }}>
          
          <div className="menu-index" style={{ color: 'rgba(255,255,255,0.7)', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '1rem', width: '100%' }}>{philIndex}</div>

          <h2 className="haus-display" style={{ color: 'var(--clr-oat)', zIndex: 3, maxWidth: '1200px', textTransform: 'uppercase' }}>
            {philTitle.split('\n').map((line, i) => (
              <span key={i}>{line}{i < philTitle.split('\n').length - 1 && <br />}</span>
            ))}
          </h2>

          <div className="about-header-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'clamp(4rem, 10vw, 8rem)', marginTop: 'clamp(2rem, 5vw, 6rem)', position: 'relative', zIndex: 2 }}>
            <div>
              <p style={{ fontSize: 'var(--text-secondary)', fontFamily: 'var(--font-serif)', color: 'var(--clr-oat)', lineHeight: 1.2, marginBottom: '2rem', maxWidth: '450px' }}>
                {philTagline}
              </p>
              <p style={{ fontSize: 'var(--text-body)', color: 'rgba(255,255,255,0.8)', maxWidth: '400px', lineHeight: 1.6 }}>
                {philBody}
              </p>
            </div>

            <div className="shape-oval about-oval" style={{ width: '100%', aspectRatio: '1/1', position: 'relative' }}>
              <Image src="/copper_pots.webp" alt="Copper pots hanging above the range in the kitchen" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
