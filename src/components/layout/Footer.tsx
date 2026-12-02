import React from 'react';
import Link from 'next/link';
import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from 'lucide-react';
import { Locale, pickText, t } from '@/lib/i18n';
import { SiteFooter } from '@/types/api';

interface FooterProps {
  locale: Locale;
  footer: SiteFooter | null;
}

function renderSocialIcon(iconName: string) {
  const key = iconName.toLowerCase();
  if (key.includes('facebook')) return <Facebook className="h-4 w-4" />;
  if (key.includes('youtube')) return <Youtube className="h-4 w-4" />;
  if (key.includes('instagram')) return <Instagram className="h-4 w-4" />;
  if (key.includes('linkedin')) return <Linkedin className="h-4 w-4" />;
  if (key.includes('twitter') || key.includes('x')) return <Twitter className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

export function Footer({ locale, footer }: FooterProps) {
  const dict = t(locale);

  const aboutText =
    (footer && pickText(footer as unknown as Record<string, unknown>, 'about', locale)) ||
    (locale === 'bn'
      ? 'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশ (HDFB) টেকসই সমাজ উন্নয়নে নিবেদিত একটি অলাভজনক মানবিক সংস্থা।'
      : 'Human Development Forum Bangladesh (HDFB) is a non-profit humanitarian organization dedicated to sustainable community development.');

  const addressText =
    (footer && pickText(footer as unknown as Record<string, unknown>, 'address', locale)) ||
    (locale === 'bn' ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh');

  const email = footer?.email || 'info@hdfb.org';
  const phone = footer?.phone || '+880-1700-000000';
  const copyrightText =
    (footer && pickText(footer as unknown as Record<string, unknown>, 'copyright', locale)) ||
    `© ${new Date().getFullYear()} ${dict.orgName}`;

  const socialLinks = footer?.socialLinks ?? [];

  return (
    <footer className="bg-[#0F294A] text-white">
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Left Column: Organization Info + Left-Aligned Admin-Controlled Social Icons */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3399ff] text-white">
                <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6" aria-hidden="true">
                  <circle cx="18" cy="10" r="4" fill="currentColor" />
                  <path
                    d="M10 26c0-4.4 3.6-8 8-8s8 3.6 8 8"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold leading-snug text-white">{dict.orgName}</h3>
                <span className="text-xs font-semibold text-[#3399ff]">{dict.orgShort}</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{aboutText}</p>

            {/* Left-aligned Admin-Controlled Social Media Links */}
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center justify-start gap-2.5 pt-2">
                {socialLinks.map((link, idx) => (
                  <a
                    key={`${link.platform}-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    title={link.platform}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#3399ff]"
                  >
                    {renderSocialIcon(link.icon || link.platform)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#3399ff]">
              {dict.footer.navigation}
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href={`/${locale}`} className="hover:text-white transition-colors">
                  {dict.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/our-initiative`}
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.initiatives}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/stories`} className="hover:text-white transition-colors">
                  {dict.nav.stories}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/focus-areas`}
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.focusAreas}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/get-involved`}
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.getInvolved}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/donate`} className="text-[#3399ff] font-semibold hover:underline">
                  {dict.nav.donate}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Policies */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#3399ff]">
              {dict.footer.legal}
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link
                  href={`/${locale}/privacy-policy`}
                  className="hover:text-white transition-colors"
                >
                  {dict.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/terms-and-conditions`}
                  className="hover:text-white transition-colors"
                >
                  {dict.footer.termsConditions}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#3399ff]">
              {dict.footer.contact}
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#3399ff]" />
                <span>{addressText}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#3399ff]" />
                <a href={`mailto:${email}`} className="hover:text-white">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#3399ff]" />
                <a href={`tel:${phone}`} className="hover:text-white">
                  {phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#091b33]">
        <div className="container mx-auto px-4 py-4 text-center text-xs text-slate-400">
          {copyrightText}
        </div>
      </div>
    </footer>
  );
}
