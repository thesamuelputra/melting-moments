import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { getCmsContent } from '@/lib/cms';
import { AREA_SERVED, BUSINESS_ID, JsonLd, SITE, breadcrumbList } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Wedding Catering',
  description: 'Wedding catering in Victoria, BC. Chef Paul Silletta plans the menu with you and holds a private tasting. On the day, his team cooks and serves the meal.',
  openGraph: {
    url: '/weddings',
    siteName: 'Melting Moments Catering',
    locale: 'en_CA',
    type: 'website',
    description: 'Wedding catering in Victoria, BC, by Chef Paul Silletta.',
    images: [{ url: '/og/og-weddings.jpg', width: 1200, height: 630, alt: 'Plated wedding entrée by Melting Moments Catering' }],
  },
};

export const revalidate = 300;

const weddingService = {
  '@type': 'Service',
  '@id': `${SITE.url}/weddings#service`,
  name: 'Wedding Catering',
  serviceType: 'Wedding catering',
  description:
    'Wedding catering in Victoria, BC. Chef Paul Silletta plans the menu with you and holds a private tasting. On the day, his team cooks and serves the meal.',
  url: `${SITE.url}/weddings`,
  provider: { '@id': BUSINESS_ID },
  areaServed: AREA_SERVED,
};

export default async function Weddings() {
  const cms = await getCmsContent();

  const subtitle = cms('weddings_header_subtitle', 'Catering');
  const title = cms('weddings_header_title', 'Weddings');
  const heading = cms('weddings_heading', 'Wedding catering');
  const body1 = cms('weddings_body_1', 'Chef Paul writes a new menu for each wedding.');
  const body2 = cms('weddings_body_2', 'We cater weddings of up to 300 guests in Greater Victoria and up-Island.');
  const ctaButton = cms('weddings_cta_button', 'Get a quote');
  const processHeading = cms('weddings_process_heading', 'How it works');
  const steps = [
    { step: '1', title: cms('weddings_step1_title', 'Consultation'), desc: cms('weddings_step1_desc', 'We talk through the menu, dietary needs, the venue and your budget, then send you a written proposal.') },
    { step: '2', title: cms('weddings_step2_title', 'Tasting'), desc: cms('weddings_step2_desc', 'Once you approve the proposal, you and your partner taste the menu with Chef Paul and settle any changes.') },
    { step: '3', title: cms('weddings_step3_title', 'The wedding day'), desc: cms('weddings_step3_desc', 'Our team arrives hours before your guests to set up, then cooks and serves the meal.') },
  ];

  return (
    <div>
        <JsonLd data={weddingService} />
        <JsonLd data={breadcrumbList([{ name: 'Home', path: '/' }, { name: 'Wedding Catering', path: '/weddings' }])} />
        <header className="container" style={{ paddingTop: "calc(80px + 3vw)", paddingBottom: "clamp(2rem, 4vw, 4rem)" }}>
            <div className="menu-index" style={{ marginBottom: "2rem" }}>{subtitle}</div>
            <h1 className="haus-display" style={{ textTransform: "uppercase" }}>{title}</h1>
            <div className="spacer-large">
                <div className="noire-divider"></div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', marginTop: '4rem', alignItems: 'center' }}>
              <div>
                <h2 className="noire-serif" style={{ marginBottom: '2rem' }}>{heading}</h2>
                <p style={{ fontSize: "var(--text-body)", opacity: 0.8, marginBottom: '1.5rem', lineHeight: 1.7 }}>
                    {body1}
                </p>
                <p style={{ fontSize: "var(--text-body)", opacity: 0.8, marginBottom: '2rem', lineHeight: 1.7 }}>
                    {body2}
                </p>
                <Link href="/contact" className="btn-solid">{ctaButton}</Link>
              </div>
              <div className="shape-editorial-tall" style={{ position: 'relative', width: '100%' }}>
                <Image src="/wedding_entree.webp" alt="Wedding reception lamb with rosemary" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} priority />
              </div>
            </div>
        </header>

        {/* Process section */}
        <section className="haus-block-container" style={{ marginTop: 'clamp(2rem, 4vw, 4rem)' }}>
          <div className="container">
            <div className="menu-index" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '2rem' }}>Booking</div>
            <h2 className="noire-serif" style={{ color: 'var(--clr-oat)', marginBottom: '4rem' }}>{processHeading}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '3rem' }}>
              {steps.map(item => (
                <div key={item.step}>
                  <div style={{ fontSize: '3rem', fontFamily: 'var(--font-serif)', color: 'var(--clr-oat)', opacity: 0.3, marginBottom: '1rem' }}>{item.step}</div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--clr-oat)', marginBottom: '0.75rem' }}>{item.title}</h3>
                  <p style={{ fontSize: 'var(--text-body)', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
    </div>
  );
}
