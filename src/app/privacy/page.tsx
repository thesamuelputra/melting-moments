import type { Metadata } from 'next';
import { JsonLd, breadcrumbList } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Melting Moments Catering and Guido\'s Gourmet handle your personal information.',
};

export const revalidate = 300;

export default function PrivacyPolicy() {
  return (
    <div>
        <JsonLd data={breadcrumbList([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy' }])} />
        <header className="container" style={{ paddingTop: "calc(80px + 3vw)", paddingBottom: "clamp(4rem, 10vw, 8rem)" }}>
            <div className="menu-index" style={{ marginBottom: "2rem" }}>Legal</div>
            <h1 className="haus-display" style={{ textTransform: "uppercase" }}>Privacy policy</h1>
            <div className="spacer-large">
                <div className="noire-divider"></div>
            </div>
            
            <div style={{ maxWidth: '700px', margin: '4rem auto 0 auto' }}>
               <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
                   This policy covers Melting Moments Catering and Guido&apos;s Gourmet. We use the personal information you give us through our contact and order forms, including your name, email address, phone number and event or order details, only to communicate with you about your inquiry or order.
               </p>
               <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
                   When you place a Guido&apos;s Gourmet order for delivery, we collect your address and use it only to deliver that order. This information is stored securely and is not shared with third parties except as required for delivery.
               </p>
               <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
                   We do not sell or rent your personal information. To run this website and respond to you, we rely on a few service providers who process data on our behalf: Convex (secure database hosting), Resend (transactional email delivery) and Vercel (website hosting and analytics). These providers may store data on servers located outside Canada. We keep inquiry and order records only as long as necessary to serve you and to meet our legal and accounting obligations.
               </p>
               <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
                   This site uses a single first-party cookie to keep the site administrator signed in. Our analytics do not use advertising cookies. You can control or disable cookies through your browser settings.
               </p>
               <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
                   To access, correct or delete the personal information we hold about you, contact us at <a href="mailto:info@meltingmoments.ca" style={{ textDecoration: 'underline' }}>info@meltingmoments.ca</a> or 250-385-2462.
               </p>
               <p style={{ opacity: 0.4, fontSize: 'var(--text-micro)', marginTop: '4rem' }}>
                   Last updated: December 2026
               </p>
            </div>
        </header>
    </div>
  );
}
