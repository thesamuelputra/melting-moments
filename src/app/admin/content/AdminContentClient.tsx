'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { saveSiteContent } from './actions';
import { TextAreaField, TextField, useDirtyGuard, useToast } from '../_components';

/*
 * Content registry: every editable text on the site is registered here.
 * Each page has sections, and each section has fields.
 * The `key` maps directly to a businessSettings key in Convex.
 * The `hint` tells the admin *exactly* where this text appears on the live site.
 *
 * IMPORTANT: every `default` below is an exact copy of the hardcoded fallback
 * in the consuming public page (grep the key in src/app to verify). If a page
 * fallback changes, update it here too; the editor treats `default` as the
 * "built-in site copy" for the Reset control.
 */
const CONTENT_SCHEMA = [
  {
    page: 'Home',
    slug: '/',
    sections: [
      {
        section: 'Quote block',
        hint: 'The dark block near the bottom of the home page',
        fields: [
          { key: 'home_cta_heading', label: 'Heading', hint: 'Large heading in the block', type: 'textarea' as const, default: 'Getting a quote' },
          { key: 'home_cta_body', label: 'Text', hint: 'One line under the heading', type: 'text' as const, default: 'Tell us the date, the number of guests and where the event will be.' },
          { key: 'home_cta_button', label: 'Button', hint: 'Text on the button that opens the contact page', type: 'text' as const, default: 'Get a quote' },
        ],
      },
    ],
  },
  {
    page: 'About',
    slug: '/about',
    sections: [
      {
        section: 'Top of the page',
        hint: 'Title, photo and the text beside it',
        fields: [
          { key: 'about_header_index', label: 'Label', hint: 'Small capitals above the title', type: 'text' as const, default: 'About' },
          { key: 'about_header_title', label: 'Title', hint: 'Large title, split into lines the way you type it', type: 'text' as const, default: 'Melting\nMoments' },
          { key: 'about_header_tagline', label: 'Intro', hint: 'Large serif text beside the photo', type: 'text' as const, default: 'A catering kitchen in Esquimalt, run by Chef Paul Silletta since 2009.' },
          { key: 'about_header_body', label: 'Text', hint: 'Paragraph under the intro', type: 'textarea' as const, default: 'We started in a family kitchen in Victoria and still cook everything from scratch. We plan a new menu for each event.' },
        ],
      },
      {
        section: 'Ingredients block',
        hint: 'The dark block lower on the About page',
        fields: [
          { key: 'about_philosophy_index', label: 'Label', hint: 'Small capitals above the title', type: 'text' as const, default: 'Sourcing' },
          { key: 'about_philosophy_title', label: 'Title', hint: 'Large title, split into lines the way you type it', type: 'text' as const, default: 'Local\ningredients' },
          { key: 'about_philosophy_tagline', label: 'Intro', hint: 'Large serif text under the title', type: 'text' as const, default: 'We buy from farms on Vancouver Island and from independent suppliers.' },
          { key: 'about_philosophy_body', label: 'Text', hint: 'Paragraph under the intro', type: 'textarea' as const, default: 'Menus change with the seasons, so what we cook depends on what the farms have at the time of your event.' },
        ],
      },
    ],
  },
  {
    page: 'Menus',
    slug: '/menus',
    sections: [
      {
        section: 'Top of the page',
        hint: 'Label and title above the photo',
        fields: [
          { key: 'menus_header_index', label: 'Label', hint: 'Small capitals above the title', type: 'text' as const, default: 'Catering' },
          { key: 'menus_header_title', label: 'Title', hint: 'Large title, split into lines the way you type it', type: 'text' as const, default: 'Sample\nmenus' },
        ],
      },
      {
        section: 'Terms',
        hint: 'The paragraph at the bottom of the menus',
        fields: [
          { key: 'menus_disclaimer', label: 'Terms', hint: 'Tax, gratuity, deposit, guest count and minimum numbers', type: 'textarea' as const, default: 'These are sample menus, and any of them can be changed. 5% tax and 15% gratuity are extra. A 25% deposit is due at booking and the balance 7 days before the event. The final guest count is due 2 weeks before. Per-person prices are based on at least 75 guests. Prices can change without notice.' },
        ],
      },
    ],
  },
  {
    page: 'Weddings',
    slug: '/weddings',
    sections: [
      {
        section: 'Top of the page',
        hint: 'Title, photo and the text beside it',
        fields: [
          { key: 'weddings_header_subtitle', label: 'Label', hint: 'Small capitals above the title', type: 'text' as const, default: 'Catering' },
          { key: 'weddings_header_title', label: 'Title', hint: 'Large title', type: 'text' as const, default: 'Weddings' },
          { key: 'weddings_heading', label: 'Heading', hint: 'Heading beside the photo', type: 'text' as const, default: 'Wedding catering' },
          { key: 'weddings_body_1', label: 'First paragraph', hint: 'Under the heading', type: 'textarea' as const, default: 'Chef Paul writes a new menu for each wedding.' },
          { key: 'weddings_body_2', label: 'Second paragraph', hint: 'Under the first paragraph', type: 'textarea' as const, default: 'We cater weddings of up to 300 guests in Greater Victoria and up-Island.' },
          { key: 'weddings_cta_button', label: 'Button', hint: 'Text on the button that opens the contact page', type: 'text' as const, default: 'Get a quote' },
        ],
      },
      {
        section: 'Booking steps',
        hint: 'The dark block with the three steps',
        fields: [
          { key: 'weddings_process_heading', label: 'Heading', hint: 'Heading above the steps', type: 'text' as const, default: 'How it works' },
          { key: 'weddings_step1_title', label: 'Step 1 title', hint: 'Name of the first step', type: 'text' as const, default: 'Consultation' },
          { key: 'weddings_step1_desc', label: 'Step 1 text', hint: 'What happens in the first step', type: 'textarea' as const, default: 'We talk through the menu, dietary needs, the venue and your budget, then send you a written proposal.' },
          { key: 'weddings_step2_title', label: 'Step 2 title', hint: 'Name of the second step', type: 'text' as const, default: 'Tasting' },
          { key: 'weddings_step2_desc', label: 'Step 2 text', hint: 'What happens in the second step', type: 'textarea' as const, default: 'Once you approve the proposal, you and your partner taste the menu with Chef Paul and settle any changes.' },
          { key: 'weddings_step3_title', label: 'Step 3 title', hint: 'Name of the third step', type: 'text' as const, default: 'The wedding day' },
          { key: 'weddings_step3_desc', label: 'Step 3 text', hint: 'What happens in the third step', type: 'textarea' as const, default: 'Our team arrives hours before your guests to set up, then cooks and serves the meal.' },
        ],
      },
    ],
  },
  {
    page: 'Events',
    slug: '/events',
    sections: [
      {
        section: 'Top of the page',
        hint: 'Title, photo and the text beside it',
        fields: [
          { key: 'events_header_subtitle', label: 'Label', hint: 'Small capitals above the title', type: 'text' as const, default: 'Catering' },
          { key: 'events_header_title', label: 'Title', hint: 'Large title', type: 'text' as const, default: 'Events' },
          { key: 'events_heading', label: 'Heading', hint: 'Heading beside the photo', type: 'text' as const, default: 'Event catering' },
          { key: 'events_body_1', label: 'First paragraph', hint: 'Under the heading', type: 'textarea' as const, default: 'We cater corporate functions, birthdays, anniversaries, holiday parties and dinners aboard yachts.' },
          { key: 'events_body_2', label: 'Second paragraph', hint: 'Under the first paragraph', type: 'textarea' as const, default: 'Events can have up to 300 guests. We also cater small ones, such as a boardroom lunch for 20 or a dinner for 12.' },
          { key: 'events_cta_button', label: 'Button', hint: 'Text on the button that opens the contact page', type: 'text' as const, default: 'Get a quote' },
        ],
      },
      {
        section: 'Three boxes',
        hint: 'The three boxes under the top of the page',
        fields: [
          { key: 'events_card1_title', label: 'Box 1 title', hint: 'First box', type: 'text' as const, default: 'At your venue' },
          { key: 'events_card1_desc', label: 'Box 1 text', hint: 'First box', type: 'textarea' as const, default: 'We set up a working kitchen where the event is: an office, a home, a vineyard, a yacht or a heritage venue.' },
          { key: 'events_card2_title', label: 'Box 2 title', hint: 'Second box', type: 'text' as const, default: 'Menus' },
          { key: 'events_card2_desc', label: 'Box 2 text', hint: 'Second box', type: 'textarea' as const, default: 'Chef Paul writes the menu after a consultation with you. The sample menus are a starting point and any of them can be changed.' },
          { key: 'events_card3_title', label: 'Box 3 title', hint: 'Third box', type: 'text' as const, default: 'Service' },
          { key: 'events_card3_desc', label: 'Box 3 text', hint: 'Third box', type: 'textarea' as const, default: 'Our staff serve the meal and look after your guests.' },
        ],
      },
    ],
  },
];

type ContentField = {
  key: string;
  label: string;
  hint: string;
  type: 'text' | 'textarea';
  default: string;
};

const ALL_FIELDS: ContentField[] = CONTENT_SCHEMA.flatMap((p) => p.sections.flatMap((s) => s.fields));

/**
 * The editor baseline: the stored CMS value when one exists, otherwise the
 * built-in page fallback. cms() treats '' as unset (`settings[key] || fallback`),
 * so an empty stored value also displays as the default.
 */
function buildInitial(initialContent: Record<string, string>): Record<string, string> {
  const map: Record<string, string> = {};
  for (const field of ALL_FIELDS) {
    map[field.key] = initialContent[field.key] || field.default;
  }
  return map;
}

function SessionExpiredNotice() {
  return (
    <div
      role="alert"
      style={{
        marginBottom: '1rem', padding: '0.875rem 1rem', background: 'rgba(185,28,28,0.05)',
        border: '1px solid rgba(185,28,28,0.2)', color: '#B91C1C', fontSize: '0.85rem', borderRadius: '6px',
        display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
      }}
    >
      <span>Session expired. Log in again to keep editing.</span>
      <Link href="/admin-login" className="admin-btn admin-btn--sm" style={{ textDecoration: 'none' }}>
        Log in
      </Link>
    </div>
  );
}

export default function AdminContentClient({ initialContent }: { initialContent: Record<string, string> }) {
  const [baseline, setBaseline] = useState<Record<string, string>>(() => buildInitial(initialContent));
  const [content, setContent] = useState<Record<string, string>>(() => buildInitial(initialContent));

  const [activePage, setActivePage] = useState(CONTENT_SCHEMA[0].page);
  const [isPending, startTransition] = useTransition();
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [saveBar, setSaveBar] = useState<HTMLDivElement | null>(null);
  const toast = useToast();

  // Publish the save bar's height so the toast stack can sit above it. Toasts
  // are anchored to the same bottom-right corner as Save, and they outrank it,
  // so without this a toast lands on top of the button you just pressed and
  // blocks the next press.
  useEffect(() => {
    const root = document.documentElement;
    if (!saveBar) {
      root.style.setProperty('--admin-actionbar-height', '0px');
      return;
    }
    const publish = () => {
      root.style.setProperty('--admin-actionbar-height', `${Math.ceil(saveBar.getBoundingClientRect().height)}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(saveBar);
    return () => {
      observer.disconnect();
      root.style.setProperty('--admin-actionbar-height', '0px');
    };
  }, [saveBar]);

  const dirtyKeys = useMemo(
    () => ALL_FIELDS.map((f) => f.key).filter((k) => content[k] !== baseline[k]),
    [content, baseline]
  );
  const dirty = dirtyKeys.length > 0;
  useDirtyGuard(dirty);

  const dirtyPageNames = useMemo(() => {
    const dirtySet = new Set(dirtyKeys);
    return new Set(
      CONTENT_SCHEMA.filter((p) =>
        p.sections.some((s) => s.fields.some((f) => dirtySet.has(f.key)))
      ).map((p) => p.page)
    );
  }, [dirtyKeys]);

  const updateField = (key: string, value: string) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (dirtyKeys.length === 0) {
      toast.info('Nothing to publish');
      return;
    }
    // Dirty-key diff: persist only the fields the admin actually changed, so
    // untouched keys are never blanket-published over live copy.
    const payload: Record<string, string> = {};
    for (const key of dirtyKeys) payload[key] = content[key];
    const count = dirtyKeys.length;

    startTransition(async () => {
      const res = await saveSiteContent(payload).catch(
        () => ({ success: false as const, error: 'failed' as const })
      );
      if (res.success) {
        setBaseline((prev) => ({ ...prev, ...payload }));
        setLastSavedAt(new Date());
        setSessionExpired(false);
        toast.success(`Published ${count} change${count === 1 ? '' : 's'} to the site`);
      } else if (res.error === 'unauthorized') {
        setSessionExpired(true);
        toast.error('Session expired. Log in again.');
      } else {
        toast.error(('message' in res && res.message) || 'Could not publish. Try again.');
      }
    });
  };

  const handleDiscard = () => {
    setContent(baseline);
  };

  const activeSchema = CONTENT_SCHEMA.find((p) => p.page === activePage)!;

  function formatTime(d: Date): string {
    return d.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div style={{ paddingBottom: dirty ? '4.5rem' : 0 }}>
      {sessionExpired && <SessionExpiredNotice />}

      {/* Page Tabs */}
      <div className="admin-tabs" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        {CONTENT_SCHEMA.map((schema) => (
          <button
            key={schema.page}
            className={`admin-tab ${activePage === schema.page ? 'admin-tab--active' : ''}`}
            onClick={() => setActivePage(schema.page)}
          >
            {schema.page}
            {dirtyPageNames.has(schema.page) && (
              <span
                aria-label="(has unsaved changes)"
                style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#D97706', marginLeft: '0.4rem', verticalAlign: 'middle' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Page Context */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 400, marginBottom: '0.25rem' }}>
            {activeSchema.page}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'rgba(0,0,0,0.4)' }}>
              Editing <code style={{ background: 'rgba(0,0,0,0.04)', padding: '0.15rem 0.4rem', borderRadius: '3px', fontSize: '0.7rem' }}>{activeSchema.slug}</code>
            </p>
            <a href={activeSchema.slug} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.72rem', color: 'rgba(0,0,0,0.35)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>View page →</a>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {dirty && (
            <span style={{ fontSize: '0.7rem', color: '#D97706', fontWeight: 500 }}>
              {dirtyKeys.length} unsaved change{dirtyKeys.length === 1 ? '' : 's'}
            </span>
          )}
          <button
            className="admin-btn admin-btn--primary"
            onClick={handleSave}
            disabled={isPending || !dirty}
            style={{ padding: '0.6rem 1.5rem' }}
          >
            {isPending ? 'Publishing…' : 'Publish changes'}
          </button>
        </div>
      </div>

      {/* Content Sections */}
      {activeSchema.sections.map((section) => (
        <div key={section.section} className="admin-section" style={{ marginBottom: '1.5rem' }}>
          <div className="admin-section__header">
            <div>
              <h3>{section.section}</h3>
              <p style={{ fontSize: '0.7rem', color: 'rgba(0,0,0,0.35)', marginTop: '0.15rem' }}>{section.hint}</p>
            </div>
          </div>
          <div className="admin-section__body">
            <div style={{ display: 'grid', gap: '1.5rem', opacity: isPending ? 0.6 : 1, transition: 'opacity 0.2s ease' }}>
              {section.fields.map((field: ContentField) => {
                const value = content[field.key] ?? field.default;
                const isEdited = value !== baseline[field.key];
                const isCustomized = value !== field.default;
                // Multi-line copy (stacked display titles etc.) needs a textarea;
                // a single-line input can't enter the newline the page splits on.
                const multiline = field.type === 'textarea' || field.default.includes('\n');
                return (
                  <div key={field.key} style={{ position: 'relative' }}>
                    {/* Edited dot + reset, top-right on the label line */}
                    <div style={{ position: 'absolute', top: 0, right: 0, display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1 }}>
                      {isEdited && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#D97706' }}>
                          <span aria-hidden="true" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#D97706' }} />
                          Edited
                        </span>
                      )}
                      {isCustomized && (
                        <button
                          type="button"
                          onClick={() => updateField(field.key, field.default)}
                          disabled={isPending}
                          title="Put back the original text"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.68rem', color: 'rgba(0,0,0,0.35)', textDecoration: 'underline', textUnderlineOffset: '2px', padding: 0, lineHeight: 1 }}
                        >
                          Reset to default
                        </button>
                      )}
                    </div>
                    {multiline ? (
                      <TextAreaField
                        id={field.key}
                        label={field.label}
                        help={field.hint}
                        value={value}
                        onChange={(v) => updateField(field.key, v)}
                        disabled={isPending}
                        rows={2}
                      />
                    ) : (
                      <TextField
                        id={field.key}
                        label={field.label}
                        help={field.hint}
                        value={value}
                        onChange={(v) => updateField(field.key, v)}
                        disabled={isPending}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      {/* Sticky Save Bar */}
      {dirty && (
        <div ref={setSaveBar} style={{
          position: 'fixed',
          bottom: 0,
          left: 'var(--admin-sidebar-width, 240px)',
          right: 0,
          padding: '0.875rem 2rem',
          background: 'white',
          borderTop: '1px solid rgba(0,0,0,0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 50,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.04)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#D97706' }}>
              {dirtyKeys.length} unsaved change{dirtyKeys.length === 1 ? '' : 's'}
            </span>
            {lastSavedAt && (
              <span style={{ fontSize: '0.68rem', color: 'rgba(0,0,0,0.35)' }}>Last published at {formatTime(lastSavedAt)}</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              className="admin-btn"
              onClick={handleDiscard}
              disabled={isPending}
              style={{ fontSize: '0.78rem' }}
            >
              Discard
            </button>
            <button
              className="admin-btn admin-btn--primary"
              onClick={handleSave}
              disabled={isPending}
              style={{ padding: '0.6rem 1.5rem' }}
            >
              {isPending ? 'Publishing…' : 'Publish changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
