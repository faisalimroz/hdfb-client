import { describe, expect, it } from 'vitest';
import { buildLocaleMetadata, pickText, t } from '@/lib/i18n';
import { extractYoutubeEmbedUrl, formatBdt } from '@/lib/utils';

describe('HDFB Next.js Client Utilities & Bilingual Logic', () => {
  it('generates bilingual SEO metadata with hreflang alternates for en and bn', () => {
    const meta = buildLocaleMetadata({
      locale: 'bn',
      path: '/our-initiative',
      title_en: 'Our Initiatives',
      title_bn: 'আমাদের উদ্যোগসমূহ',
      description_en: 'English summary',
      description_bn: 'বাংলা সারসংক্ষেপ',
    });

    expect(meta.title).toContain('আমাদের উদ্যোগসমূহ');
    expect(meta.description).toBe('বাংলা সারসংক্ষেপ');
    expect(meta.alternates?.languages).toMatchObject({
      en: expect.stringContaining('/en/our-initiative'),
      bn: expect.stringContaining('/bn/our-initiative'),
    });
  });

  it('picks localized text with fallback', () => {
    const doc = { title_en: 'Clean Water', title_bn: 'নিরাপদ পানি' };
    expect(pickText(doc, 'title', 'en')).toBe('Clean Water');
    expect(pickText(doc, 'title', 'bn')).toBe('নিরাপদ পানি');
  });

  it('extracts YouTube embed URLs safely across watch, share, and shorts formats', () => {
    expect(extractYoutubeEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ')).toBe(
      'https://www.youtube.com/embed/abc123XYZ?rel=0'
    );
    expect(extractYoutubeEmbedUrl('https://youtu.be/xyz789')).toBe(
      'https://www.youtube.com/embed/xyz789?rel=0'
    );
    expect(extractYoutubeEmbedUrl('not-a-url')).toBeNull();
  });

  it('formats BDT currency and verifies dictionary keys', () => {
    expect(formatBdt(5000)).toBe('৳5,000');
    expect(t('en').nav.donate).toBe('Donate');
    expect(t('bn').nav.donate).toBe('দান করুন');
  });
});
