import { Metadata } from 'next';
import { GUIDOS_DELIVERY_FEE, JsonLd, breadcrumbList } from '@/lib/seo';

export const metadata: Metadata = {
  // Guido's carries its own brand, so bypass the Melting Moments title template.
  title: { absolute: "Order | Guido's Gourmet Ready-Made Meals, Victoria BC" },
  description: `Order form for Guido's Gourmet ready-made Italian meals. Delivery is a flat ${GUIDOS_DELIVERY_FEE} anywhere in Greater Victoria, BC. Pickup is by appointment in Esquimalt.`,
  openGraph: {
    url: '/guidos/order',
    siteName: "Guido's Gourmet",
    locale: 'en_CA',
    type: 'website',
    images: [{ url: '/og/og-guidos.jpg', width: 1200, height: 630, alt: 'Chef Paul Silletta finishing a plate with red wine reduction' }],
  },
};

// Rebuild the static page at most every five minutes
export const revalidate = 300;

export default function GuidosOrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Breadcrumb trail for search engines: Home, Guido's Gourmet, Order */}
      <JsonLd
        data={breadcrumbList([
          { name: 'Home', path: '/' },
          { name: "Guido's Gourmet", path: '/guidos' },
          { name: 'Order', path: '/guidos/order' },
        ])}
      />
      {children}
    </>
  );
}
