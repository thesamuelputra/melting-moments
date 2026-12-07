import { Metadata } from 'next';
import { AREA_SERVED, GUIDOS_DELIVERY_FEE, JsonLd, SITE, breadcrumbList } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Service Area',
  description: 'Melting Moments caters across Greater Victoria, including Langford, Colwood, Oak Bay and Saanich, and travels up-Island to Nanaimo for weddings and larger events.',
};

export const revalidate = 300;

// The eight Greater Victoria communities + Vancouver Island as an ItemList;
// mirrors the businesses' areaServed nodes emitted site-wide in layout.tsx.
const areaServedList = {
  '@type': 'ItemList',
  '@id': `${SITE.url}/service-area#areas`,
  name: `Communities served by ${SITE.name}`,
  itemListElement: AREA_SERVED.map((area, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: area,
  })),
};

export default function ServiceArea() {
  return (
    <div>
        <JsonLd data={areaServedList} />
        <JsonLd data={breadcrumbList([{ name: 'Home', path: '/' }, { name: 'Service Area', path: '/service-area' }])} />
        <header className="container" style={{ paddingTop: "calc(80px + 3vw)", paddingBottom: "clamp(4rem, 10vw, 8rem)" }}>
            <div className="menu-index" style={{ marginBottom: "2rem" }}>Catering and delivery</div>
            <h1 className="haus-display" style={{ textTransform: "uppercase" }}>Service area</h1>
            <div className="spacer-large">
                <div className="noire-divider"></div>
            </div>

            <div style={{ maxWidth: '760px', margin: '3rem auto 0 auto', textAlign: 'center' }}>
               <h2 className="noire-serif" style={{ marginBottom: '1.5rem' }}>Based in Esquimalt</h2>
               <p style={{ fontSize: "var(--text-body)", opacity: 0.8, maxWidth: '60ch', margin: '0 auto 1.5rem auto' }}>
                   We cater weddings and events across Greater Victoria.
               </p>
            </div>

            {/* The communities named here match SERVICE_COMMUNITIES in src/lib/seo.ts */}
            <div style={{ maxWidth: '880px', margin: 'clamp(3rem, 6vw, 5rem) auto 0', textAlign: 'center' }}>
               <div className="menu-index" style={{ marginBottom: '2rem' }}>Greater Victoria</div>
               <ul
                 style={{
                   listStyle: 'none',
                   margin: '0 auto',
                   padding: 0,
                   display: 'grid',
                   gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                   gap: '1px',
                   backgroundColor: 'rgba(0,0,0,0.1)',
                   border: '1px solid rgba(0,0,0,0.1)',
                 }}
               >
                 {[
                   'Victoria',
                   'Esquimalt',
                   'Oak Bay',
                   'Saanich',
                   'Langford',
                   'Colwood',
                   'View Royal',
                   'Sidney',
                 ].map((place) => (
                   <li
                     key={place}
                     className="noire-serif"
                     style={{
                       backgroundColor: 'var(--clr-bone)',
                       padding: '2rem 1rem',
                       fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)',
                     }}
                   >
                     {place}
                   </li>
                 ))}
               </ul>
            </div>

            {/* Notes */}
            <div
              style={{
                maxWidth: '880px',
                margin: 'clamp(3rem, 6vw, 5rem) auto 0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'clamp(2rem, 4vw, 3rem)',
              }}
            >
               <div>
                 <p className="menu-index" style={{ marginBottom: '1rem' }}>Weddings and large events</p>
                 <p style={{ fontSize: 'var(--text-body)', opacity: 0.8, maxWidth: '38ch' }}>
                   For weddings and larger events, Chef Paul and his team also travel up-Island, to the Cowichan Valley, Nanaimo and further. Tell us where the event is when you ask for a quote.
                 </p>
               </div>
               <div>
                 <p className="menu-index" style={{ marginBottom: '1rem' }}>Guido&apos;s Gourmet delivery</p>
                 <p style={{ fontSize: 'var(--text-body)', opacity: 0.8, maxWidth: '38ch' }}>
                   Guido&apos;s Gourmet meals are delivered anywhere in Greater Victoria for a flat {GUIDOS_DELIVERY_FEE}. Pickup is by appointment at our Esquimalt kitchen.
                 </p>
               </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: 'clamp(3rem, 6vw, 5rem)' }}>
               <div style={{ padding: '2rem', border: '1px solid var(--clr-ink)', display: 'inline-block' }}>
                 <p className="menu-index">Kitchen</p>
                 <p style={{ fontWeight: 600, marginTop: '0.5rem' }}>614 Grenville Ave, Esquimalt</p>
                 <p style={{ opacity: 0.6, marginTop: '0.25rem', fontSize: 'var(--text-micro)' }}>Victoria, British Columbia</p>
               </div>
            </div>
        </header>
    </div>
  );
}
