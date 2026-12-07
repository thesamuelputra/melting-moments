import Image from 'next/image';
import { Metadata } from 'next';
import { getCmsValue, getMenuItems, getSettings } from '@/lib/cms';
import { categoryLabel, resolveCategoryOrder } from '@/lib/menu-category-order';
import { JsonLd, menuNode } from '@/lib/seo';
import MenuClient from './MenuClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Catering Menus',
  description: 'Sample catering menus with prices from Melting Moments in Victoria, BC: buffet packages, carved entrées, Italian dinners, BBQ, breakfast and lunch.',
  openGraph: {
    url: '/menus',
    siteName: 'Melting Moments Catering',
    locale: 'en_CA',
    type: 'website',
    description: 'Sample catering menus with prices from Melting Moments in Victoria, BC.',
    images: [{ url: '/og/og-menus.jpg', width: 1200, height: 630, alt: 'Assorted catering dishes by Melting Moments Catering' }],
  },
};

export default async function MenusPage() {
  const [items, settings] = await Promise.all([
    getMenuItems().catch(() => []),
    getSettings(),
  ]);
  const cms = (key: string, fallback: string) => getCmsValue(settings, key, fallback);

  const headerIndex = cms('menus_header_index', 'Catering');
  const headerTitle = cms('menus_header_title', 'Sample\nmenus');
  const disclaimer = cms('menus_disclaimer', 'These are sample menus, and any of them can be changed. 5% tax and 15% gratuity are extra. A 25% deposit is due at booking and the balance 7 days before the event. The final guest count is due 2 weeks before. Per-person prices are based on at least 75 guests. Prices can change without notice.');

  // Serialize Convex items to plain objects for the client component
  const menuItems = items.map((item) => ({
    id: item._id,
    category: item.category,
    name: item.name,
    description: item.description,
    price: item.price ?? null,
    priceLabel: item.priceLabel,
    orderIndex: item.orderIndex,
    isActive: item.isActive,
    isFeatured: item.isFeatured,
  }));

  // Section order: CMS-managed via the admin Menus page ("Reorder categories"),
  // falling back to the original hardcoded order; unknown categories appended.
  const savedOrder = (settings['menu_category_order'] ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const categoryOrder = resolveCategoryOrder(savedOrder, menuItems.map((m) => m.category));

  // schema.org Menu JSON-LD fed from the same server-fetched items.
  // menuNode emits an Offer only when price is a number (null prices skipped).
  const sections = categoryOrder
    .map((cat) => ({
      name: categoryLabel(cat),
      items: menuItems
        .filter((m) => m.category === cat && m.isActive !== false)
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((m) => ({
          name: m.name,
          description: m.description || undefined,
          price: m.price,
        })),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div>
      <header className="container" style={{ paddingTop: 'calc(80px + 3vw)', paddingBottom: 'clamp(1rem, 2vw, 2rem)' }}>
        <div className="menu-index" style={{ marginBottom: '2rem' }}>{headerIndex}</div>
        <h1 className="haus-display" style={{ marginBottom: '4rem', textTransform: 'uppercase' }}>
          {headerTitle.split('\n').map((line, i) => (
            <span key={i}>{line}{i < headerTitle.split('\n').length - 1 && <br />}</span>
          ))}
        </h1>
        <div className="shape-editorial-tall" style={{ width: '100%', position: 'relative', aspectRatio: '16/9', marginBottom: '4rem' }}>
          <Image src="/catering_menu_hero.webp" alt="Assorted catering dishes including pasta, steak, and chicken roulade" fill sizes="100vw" style={{ objectFit: 'cover', objectPosition: 'center' }} priority />
        </div>
      </header>
      <MenuClient menuItems={menuItems} disclaimer={disclaimer} categoryOrder={categoryOrder} />
      <JsonLd data={menuNode(sections)} />
    </div>
  );
}
