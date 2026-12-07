import { NextResponse } from 'next/server';
import { fetchMutation, fetchQuery } from 'convex/nextjs';
import { api } from '@/../convex/_generated/api';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// RESEND_FROM must be an address on a domain verified in the Resend dashboard.
const FROM_ADDRESS = process.env.RESEND_FROM || 'onboarding@resend.dev';

// Strip control characters from user input before interpolating into email subject headers
const clean = (s: string) => s.replace(/[\r\n\t]+/g, ' ').slice(0, 120);

import { escapeHtml, isValidEmail } from '@/lib/sanitize';
import { eventTypeLabel, guestCountLabel } from '@/lib/inquiry-options';
import { SITE } from '@/lib/seo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Spam protection honeypot
    if (body.website) {
       console.log('[Contact API] Honeypot triggered, rejecting silently.');
       return NextResponse.json({ success: true, message: 'Inquiry received' });
    }

    // Authoritative rate limit, backed by Convex. The in-memory limiter in
    // src/proxy.ts is per-isolate on Vercel, so it stays as a best-effort
    // front line while this check is the one that holds globally. Fails
    // open: a Convex outage must never block a real inquiry.
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip =
      forwardedFor?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    try {
      const rate = await fetchMutation(api.rateLimits.hit, {
        adminSecret: process.env.ADMIN_PASSWORD!,
        key: `contact:${ip}`,
        limit: 10,
        windowMs: 60000,
      });
      if (!rate.allowed) {
        return NextResponse.json(
          { error: 'Too many requests' },
          { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds ?? 60) } }
        );
      }
    } catch (rateLimitError) {
      console.error('[Contact API] Rate limit check failed, allowing request:', rateLimitError);
    }

    if (!body.eventType || !body.name || !body.email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!isValidEmail(String(body.email))) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Basic input length caps to prevent abuse
    const name = String(body.name).slice(0, 200);
    const email = String(body.email).slice(0, 200);
    const phone = String(body.phone || '').slice(0, 50);
    const eventType = String(body.eventType).slice(0, 100);
    const guestCount = String(body.guestCount || '').slice(0, 50);
    const date = String(body.date || '').slice(0, 50);
    const venue = String(body.venue || '').slice(0, 300);
    const details = String(body.details || '').slice(0, 2000);
    
    await fetchMutation(api.inquiries.create, {
      name,
      email,
      phone,
      eventType,
      guestCount,
      date,
      venue,
      notes: details,
    });
    
    if (process.env.RESEND_API_KEY) {
      // Admin notification preference: only 'false' suppresses the owner
      // email (missing/any other value = notify). A settings outage must
      // never block notifications, so default to notifying on failure.
      let notifyOwner = true;
      try {
        const settings = await fetchQuery(api.businessSettings.getAll);
        notifyOwner = settings['emailOnNewInquiry'] !== 'false';
      } catch (settingsError) {
        console.error('[Contact API] Could not load notification settings, defaulting to notify:', settingsError);
      }

      const eventTypeText = eventTypeLabel(eventType);

      // Escape all user input for HTML context
      const eName = escapeHtml(name);
      const eEmail = escapeHtml(email);
      const ePhone = escapeHtml(phone);
      const eEventType = escapeHtml(eventTypeText);
      const eGuestCount = escapeHtml(guestCountLabel(guestCount));
      const eDate = escapeHtml(date);
      const eVenue = escapeHtml(venue);
      const eDetails = escapeHtml(details);

      // Email to Chef Paul / business owner; skipped when the admin turned
      // off "Email on new inquiry" (customer confirmation is unaffected).
      if (notifyOwner) {
        try {
          const { error: ownerEmailError } = await resend!.emails.send({
            from: `Melting Moments Catering <${FROM_ADDRESS}>`,
            to: process.env.OWNER_EMAIL || SITE.email,
            replyTo: email,
            subject: `New inquiry from ${clean(name)}: ${clean(eventTypeText)}`,
            html: `
              <h2>New inquiry</h2>
              <p><strong>Name:</strong> ${eName}</p>
              <p><strong>Email:</strong> ${eEmail}</p>
              <p><strong>Phone:</strong> ${ePhone || 'Not given'}</p>
              <p><strong>Event type:</strong> ${eEventType}</p>
              <p><strong>Guests:</strong> ${eGuestCount || 'Not given'}</p>
              <p><strong>Date:</strong> ${eDate || 'Not given'}</p>
              <p><strong>Venue:</strong> ${eVenue || 'Not given'}</p>
              <p><strong>Notes:</strong> ${eDetails || 'Not given'}</p>
              <br/>
              <p><a href="https://meltingmoments.ca/admin">Open the admin</a></p>
            `
          });

          // The lead is already saved in Convex, so a returned email error is non-fatal. Log loudly.
          if (ownerEmailError) {
            console.error('[Contact API] Owner notification email failed:', ownerEmailError);
          }
        } catch (ownerEmailThrew) {
          // A thrown transport error must stay non-fatal too, or the customer retries and duplicates the lead.
          console.error('[Contact API] Owner notification email threw:', ownerEmailThrew);
        }
      }

      // Confirmation email to the customer
      try {
        const { error: confirmationEmailError } = await resend!.emails.send({
          from: `Melting Moments Catering <${FROM_ADDRESS}>`,
          to: email,
          subject: 'Your inquiry to Melting Moments Catering',
          html: `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #070707;">
              <div style="text-align: center; padding: 3rem 2rem; border-bottom: 1px solid #eee;">
                <h1 style="font-size: 1.8rem; font-weight: 400; margin: 0;">Melting Moments</h1>
                <p style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.5; margin-top: 0.5rem;">Catering, Victoria BC</p>
              </div>
              <div style="padding: 2rem;">
                <p style="font-size: 1rem; line-height: 1.6;">Dear ${eName},</p>
                <p style="font-size: 1rem; line-height: 1.6;">Thank you for contacting Melting Moments Catering. Chef Paul will reply within one business day.</p>
                <div style="background: #F7F6F0; padding: 1.5rem; margin: 1.5rem 0; border-left: 3px solid #070707;">
                  <p style="margin: 0 0 0.5rem 0; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.5;">Your inquiry</p>
                  <p style="margin: 0.25rem 0;"><strong>Type:</strong> ${eEventType}</p>
                  <p style="margin: 0.25rem 0;"><strong>Guests:</strong> ${eGuestCount || 'Not given'}</p>
                  <p style="margin: 0.25rem 0;"><strong>Date:</strong> ${eDate || 'Not given'}</p>
                  ${eVenue ? `<p style="margin: 0.25rem 0;"><strong>Venue:</strong> ${eVenue}</p>` : ''}
                </div>
                <p style="font-size: 0.9rem; line-height: 1.6; opacity: 0.8;">You can see our <a href="https://meltingmoments.ca/menus" style="color: #070707;">sample menus</a> on the website, or call us at <a href="${SITE.phoneHref}" style="color: #070707;">${SITE.phoneDisplay}</a>.</p>
                <p style="font-size: 1rem; line-height: 1.6; margin-top: 1.5rem;">Warm regards,<br/>Chef Paul Silletta<br/><span style="opacity: 0.5; font-size: 0.85rem;">Melting Moments Catering</span></p>
              </div>
              <div style="text-align: center; padding: 1.5rem 2rem; border-top: 1px solid #eee; font-size: 0.7rem; opacity: 0.4;">
                ${SITE.addressFull}<br/>${SITE.phoneDisplay}
              </div>
            </div>
          `
        });

        // The lead is already saved in Convex, so a returned email error is non-fatal. Log loudly.
        if (confirmationEmailError) {
          console.error('[Contact API] Customer confirmation email failed:', confirmationEmailError);
        }
      } catch (confirmationEmailThrew) {
        // A thrown transport error must stay non-fatal too, or the customer retries and duplicates the lead.
        console.error('[Contact API] Customer confirmation email threw:', confirmationEmailThrew);
      }
    }

    console.log(`[Contact API] Inquiry received for ${eventType} (${name.charAt(0)}***).`);
    
    return NextResponse.json({ success: true, message: 'Inquiry received' });
  } catch (error) {
    console.error('[Contact API] Error processing request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
