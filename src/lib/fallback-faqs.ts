/**
 * Single source of truth for the fallback FAQs.
 *
 * These render on the public /faq page whenever the CMS `faqs` table is
 * empty, and seed the CMS via the admin FAQ module's "Import starter FAQs"
 * button. Both surfaces import from here; never duplicate these strings
 * (a copy in the admin module previously drifted from the public page).
 *
 * Categories map to the public page sections:
 *   'catering' → the "Catering" section (uncategorized CMS FAQs land here too)
 *   'guidos'   → the "Guido's Gourmet" ready-made meals section
 */
export type FallbackFaqCategory = 'catering' | 'guidos';

export type FallbackFaq = {
  question: string;
  answer: string;
  category: FallbackFaqCategory;
};

export const FALLBACK_FAQS: FallbackFaq[] = [
  // ===== Catering =====
  {
    question: 'How far in advance should I book?',
    answer:
      'For a wedding, 9 to 12 months ahead. For other events, 2 to 3 months. Shorter notice is sometimes possible.',
    category: 'catering',
  },
  {
    question: 'Do you offer tastings?',
    answer:
      'Yes. Once you approve the proposal, we book a private tasting with Chef Paul to settle the menu.',
    category: 'catering',
  },
  {
    question: 'Are staff and rentals included?',
    answer:
      'They can be. A proposal can include servers and bartenders, and we can arrange rentals such as linens, glassware and plates.',
    category: 'catering',
  },
  {
    question: 'Do you accommodate dietary restrictions?',
    answer:
      'Yes. We cook vegan, gluten-free and allergy-safe menus. Tell us what your guests need when you ask for a quote.',
    category: 'catering',
  },
  // ===== Guido's Gourmet (ready-made meals) =====
  {
    question: 'How do I order ready-made meals?',
    answer:
      'Fill in the order form with the meals you want. Chef Paul replies within 24 hours to confirm the order and arrange delivery or pickup.',
    category: 'guidos',
  },
  {
    question: 'What is the delivery fee?',
    answer: 'Delivery is $12.50 anywhere in Greater Victoria.',
    category: 'guidos',
  },
  {
    question: 'Can I pick up my order instead?',
    answer:
      'Yes, by appointment at 614 Grenville Ave, Esquimalt. Paul sets a time with you when he confirms the order.',
    category: 'guidos',
  },
  {
    question: 'How long do the meals keep?',
    answer:
      'Most meals keep 3 to 5 days in the fridge. Soups and stews can be frozen for up to 3 months. Reheating instructions come with each order.',
    category: 'guidos',
  },
  {
    question: 'Are there ready-made meals for dietary restrictions?',
    answer:
      'There are vegan and vegetarian meals. If you have allergies, note them on the order form and Paul will tell you which meals are safe.',
    category: 'guidos',
  },
  {
    question: 'What are Tiramisu Cans?',
    answer:
      'Single servings of tiramisu in sealed cans, in 5 flavours. They keep for up to 2 weeks in the fridge.',
    category: 'guidos',
  },
];
