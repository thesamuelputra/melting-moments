import { getMenuItems, getGuidosProducts, getFaqs, getSettings } from '@/lib/cms';
import { categoryLabel } from '@/lib/menu-category-order';
import { SITE, SERVICE_COMMUNITIES, GUIDOS_DELIVERY_FEE } from '@/lib/seo';

// /llms.txt: curated business summary for answer engines and assistant
// crawlers. Composed from live CMS content with the same 300s ISR window as
// the public pages; each CMS getter degrades to a pointer at the live page
// if Convex is unavailable.
export const revalidate = 300;

/** Collapse CMS text to a single markdown-safe line. */
function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function money(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export async function GET(): Promise<Response> {
  const [menuItems, products, faqs, settings] = await Promise.all([
    getMenuItems().catch(() => []),
    getGuidosProducts().catch(() => []),
    getFaqs().catch(() => []),
    getSettings(), // already outage-safe (returns {})
  ]);

  const hoursNote = settings['business_hours_note'] || 'Consultations and tastings by appointment';
  const lines: string[] = [];

  lines.push('# Melting Moments Catering');
  lines.push('');
  lines.push(
    "Melting Moments Catering is a caterer in Esquimalt, part of Greater Victoria, BC, Canada. It is owned and run by Chef Paul Silletta and has catered weddings and events since 2009. The same kitchen makes Guido's Gourmet, a range of ready-made Italian meals for delivery or pickup."
  );
  lines.push('');
  lines.push(`Website: ${SITE.url}`);
  lines.push('');

  lines.push('## Catering');
  lines.push(`- Weddings: ${SITE.url}/weddings`);
  lines.push(`- Events (corporate functions, birthdays, anniversaries, holiday parties and dinners aboard a yacht): ${SITE.url}/events`);
  lines.push('');
  lines.push(
    'Booking starts with a consultation with Chef Paul about the menu, dietary needs, venue and budget. A written proposal follows, and once it is approved there is a private tasting with him. On the day, the team arrives early to set up, then cooks and serves the meal. Menus can include vegan, vegetarian, gluten-free and allergy-safe dishes.'
  );
  lines.push('');
  lines.push(
    'Terms: 5% tax and 15% gratuity are extra. A 25% deposit is due at booking and the balance 7 days before the event. The final guest count is due 2 weeks before the event. Per-person prices assume at least 75 guests. Prices can change.'
  );
  lines.push('');

  lines.push('## Sample catering menus');
  lines.push(`Each event gets its own menu. Sample menus with prices: ${SITE.url}/menus`);
  if (menuItems.length > 0) {
    // getMenuItems() is pre-sorted by category then orderIndex
    let currentCategory = '';
    for (const item of menuItems) {
      if (item.category !== currentCategory) {
        currentCategory = item.category;
        lines.push('');
        lines.push(`### ${oneLine(categoryLabel(item.category))}`);
      }
      const price = item.priceLabel ? `: ${oneLine(item.priceLabel)}` : '';
      lines.push(`- ${oneLine(item.name)}${price}`);
    }
  }
  lines.push('');

  lines.push("## Guido's Gourmet");
  lines.push(
    `Guido's Gourmet sells ready-made Italian meals that Chef Paul cooks from family recipes: lasagnes, pot pies, soups, pasta and desserts. Orders go through the online order form, and Paul confirms each one within 24 hours. Delivery is a flat ${GUIDOS_DELIVERY_FEE} anywhere in Greater Victoria. Pickup is by appointment at the Esquimalt kitchen. Meals keep 3 to 5 days in the fridge, and soups and stews freeze for up to 3 months. Reheating instructions come with each order. There are vegan and vegetarian options.`
  );
  lines.push('');
  lines.push(`- Menu: ${SITE.url}/guidos`);
  lines.push(`- Order form: ${SITE.url}/guidos/order`);
  const available = products.filter((p) => p.isAvailable);
  if (available.length > 0) {
    let currentCategory = '';
    for (const product of available) {
      if (product.category !== currentCategory) {
        currentCategory = product.category;
        lines.push('');
        lines.push(`### ${oneLine(product.category)}`);
      }
      const sizes =
        product.sizes && product.sizes.length > 0
          ? ` (${product.sizes.map((s) => `${oneLine(s.label)} ${money(s.price)}`).join(', ')})`
          : '';
      const limited = product.isLimitedEdition ? ', limited edition' : '';
      lines.push(`- ${oneLine(product.name)}: from ${money(product.priceFrom)}${sizes}${limited}`);
    }
  }
  lines.push('');

  lines.push('## Service area');
  lines.push(
    `Catering covers Greater Victoria: ${SERVICE_COMMUNITIES.join(', ')}. For weddings and larger events the team also travels up-Island to the Cowichan Valley, Nanaimo and further.`
  );
  lines.push('');

  lines.push('## Contact');
  lines.push(`- Phone: ${SITE.phone}`);
  lines.push(`- Email: ${SITE.email}`);
  lines.push(`- Address: ${SITE.street}, ${SITE.locality}, ${SITE.region} ${SITE.postal}, Canada`);
  lines.push(`- Hours: ${oneLine(hoursNote)}`);
  lines.push('');

  lines.push('## FAQ');
  if (faqs.length > 0) {
    for (const faq of faqs) {
      lines.push(`Q: ${oneLine(faq.question)}`);
      lines.push(`A: ${oneLine(faq.answer)}`);
      lines.push('');
    }
  } else {
    lines.push(`See ${SITE.url}/faq`);
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
