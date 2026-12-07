import { NextResponse } from 'next/server';
import { fetchMutation } from 'convex/nextjs';
import { api } from '@/../convex/_generated/api';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// RESEND_FROM must be an address on a domain verified in the Resend dashboard.
const FROM_ADDRESS = process.env.RESEND_FROM || 'onboarding@resend.dev';

// Strip control characters from user input before interpolating into email subject headers
const clean = (s: string) => s.replace(/[\r\n\t]+/g, ' ').slice(0, 120);

import { escapeHtml, isValidEmail } from '@/lib/sanitize';
import { GUIDOS_DELIVERY_FEE, SITE } from '@/lib/seo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Spam protection honeypot
    if (body.website) {
       console.log('[Guidos Order API] Honeypot triggered, rejecting silently.');
       return NextResponse.json({ success: true, message: 'Order received' });
    }

    // Authoritative rate limit, backed by Convex. The in-memory limiter in
    // src/proxy.ts is per-isolate on Vercel, so it stays as a best-effort
    // front line while this check is the one that holds globally. Fails
    // open: a Convex outage must never block a real order.
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip =
      forwardedFor?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    try {
      const rate = await fetchMutation(api.rateLimits.hit, {
        adminSecret: process.env.ADMIN_PASSWORD!,
        key: `order:${ip}`,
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
      console.error('[Guidos Order API] Rate limit check failed, allowing request:', rateLimitError);
    }

    if (!body.name || !body.email || !body.phone || !body.items || !body.deliveryMethod) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!isValidEmail(String(body.email))) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Basic input length caps
    const name = String(body.name).slice(0, 200);
    const email = String(body.email).slice(0, 200);
    const phone = String(body.phone).slice(0, 50);
    const items = String(body.items).slice(0, 3000);
    const rawMethod = String(body.deliveryMethod);
    if (rawMethod !== 'delivery' && rawMethod !== 'pickup') {
      return NextResponse.json({ error: 'Invalid delivery method' }, { status: 400 });
    }
    const deliveryMethod: 'delivery' | 'pickup' = rawMethod;
    const address = String(body.address || '').slice(0, 500);
    const notes = String(body.notes || '').slice(0, 2000);
    if (deliveryMethod === 'delivery' && !address.trim()) {
      return NextResponse.json({ error: 'Delivery address is required for delivery orders' }, { status: 400 });
    }

    // Escape for HTML
    const eName = escapeHtml(name);
    const eEmail = escapeHtml(email);
    const ePhone = escapeHtml(phone);
    const eItems = escapeHtml(items);
    const eDeliveryMethod = deliveryMethod === 'delivery' ? `Delivery (${GUIDOS_DELIVERY_FEE}) to ${escapeHtml(address)}` : `Pickup by appointment at ${SITE.addressShort}`;
    const eNotes = escapeHtml(notes);

    // Persist to Convex database
    await fetchMutation(api.guidosOrders.create, {
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      items,
      deliveryMethod,
      deliveryAddress: address || undefined,
      notes: notes || undefined,
    });
    
    if (process.env.RESEND_API_KEY) {
      try {
        const { error: ownerEmailError } = await resend!.emails.send({
          from: `Guido's Gourmet <${FROM_ADDRESS}>`,
          to: process.env.OWNER_EMAIL || SITE.email,
          replyTo: email,
          subject: `New Guido's Gourmet order from ${clean(name)}`,
          html: `
            <h2>New Guido's Gourmet order</h2>
            <p><strong>Name:</strong> ${eName}</p>
            <p><strong>Email:</strong> ${eEmail}</p>
            <p><strong>Phone:</strong> ${ePhone}</p>
            <p><strong>Delivery or pickup:</strong> ${eDeliveryMethod}</p>
            <hr/>
            <p><strong>Items:</strong></p>
            <pre style="white-space: pre-wrap; font-family: inherit;">${eItems}</pre>
            ${eNotes ? `<p><strong>Notes:</strong> ${eNotes}</p>` : ''}
            <br/>
            <p><a href="https://meltingmoments.ca/admin">Open the admin</a></p>
          `
        });

        // The order is already saved in Convex, so a returned email error is non-fatal. Log loudly.
        if (ownerEmailError) {
          console.error('[Guidos Order API] Owner notification email failed:', ownerEmailError);
        }
      } catch (ownerEmailThrew) {
        // A thrown transport error must stay non-fatal too, or the customer retries and duplicates the order.
        console.error('[Guidos Order API] Owner notification email threw:', ownerEmailThrew);
      }

      // Confirmation email to the customer
      try {
        const { error: confirmationEmailError } = await resend!.emails.send({
          from: `Guido's Gourmet <${FROM_ADDRESS}>`,
          to: email,
          subject: "We received your Guido's Gourmet order",
          html: `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #070707;">
              <div style="text-align: center; padding: 3rem 2rem; border-bottom: 1px solid #eee;">
                <h1 style="font-size: 1.8rem; font-weight: 400; margin: 0;">Guido's Gourmet</h1>
                <p style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.5; margin-top: 0.5rem;">Ready-made Italian meals</p>
              </div>
              <div style="padding: 2rem;">
                <p style="font-size: 1rem; line-height: 1.6;">Dear ${eName},</p>
                <p style="font-size: 1rem; line-height: 1.6;">Thank you for your order. Chef Paul will review it and confirm within 24 hours.</p>
                <div style="background: #F7F6F0; padding: 1.5rem; margin: 1.5rem 0; border-left: 3px solid #070707;">
                  <p style="margin: 0 0 0.5rem 0; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.5;">Your order</p>
                  <pre style="white-space: pre-wrap; font-family: inherit; margin: 0.5rem 0;">${eItems}</pre>
                  <p style="margin: 0.5rem 0 0 0;"><strong>${eDeliveryMethod}</strong></p>
                </div>
                <p style="font-size: 0.9rem; line-height: 1.6; opacity: 0.8;">If you have any questions, call us at <a href="${SITE.phoneHref}" style="color: #070707;">${SITE.phoneDisplay}</a>.</p>
                <p style="font-size: 1rem; line-height: 1.6; margin-top: 1.5rem;">Warm regards,<br/>Chef Paul Silletta<br/><span style="opacity: 0.5; font-size: 0.85rem;">Guido's Gourmet</span></p>
              </div>
              <div style="text-align: center; padding: 1.5rem 2rem; border-top: 1px solid #eee; font-size: 0.7rem; opacity: 0.4;">
                ${SITE.addressFull}<br/>${SITE.phoneDisplay}
              </div>
            </div>
          `
        });

        // The order is already saved in Convex, so a returned email error is non-fatal. Log loudly.
        if (confirmationEmailError) {
          console.error('[Guidos Order API] Customer confirmation email failed:', confirmationEmailError);
        }
      } catch (confirmationEmailThrew) {
        // A thrown transport error must stay non-fatal too, or the customer retries and duplicates the order.
        console.error('[Guidos Order API] Customer confirmation email threw:', confirmationEmailThrew);
      }
    }

    console.log(`[Guidos Order API] Order received (${deliveryMethod}) from ${name.charAt(0)}***.`);
    
    return NextResponse.json({ success: true, message: 'Order received' });
  } catch (error) {
    console.error('[Guidos Order API] Error processing order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
