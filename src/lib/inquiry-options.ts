/**
 * Choices on the contact form. The value is stored with the inquiry; the
 * label is what people read on the form, in the emails and in the admin.
 */
export const EVENT_TYPE_OPTIONS = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'event', label: 'Other event' },
  { value: 'ready-made', label: "Ready-made meals (Guido's Gourmet)" },
  { value: 'other', label: 'General inquiry' },
];

export const GUEST_COUNT_OPTIONS = [
  { value: 'under50', label: 'Under 50' },
  { value: '50-100', label: '50 to 100' },
  { value: '100-250', label: '100 to 250' },
  { value: '250+', label: 'Over 250' },
];

const EVENT_TYPE_LABELS = new Map(EVENT_TYPE_OPTIONS.map((o) => [o.value, o.label]));
const GUEST_COUNT_LABELS = new Map(GUEST_COUNT_OPTIONS.map((o) => [o.value, o.label]));

/**
 * Older inquiries can hold event types the form no longer offers, such as
 * "corporate". Those show as stored, with a capital first letter.
 */
export function eventTypeLabel(value: string): string {
  return EVENT_TYPE_LABELS.get(value) ?? value.charAt(0).toUpperCase() + value.slice(1);
}

export function guestCountLabel(value: string): string {
  return GUEST_COUNT_LABELS.get(value) ?? value;
}
