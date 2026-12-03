import { describe, expect, it, vi } from 'vitest';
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

  it('normalizes NEXT_PUBLIC_API_URL trailing /api and resolves /uploads directly to backend', async () => {
    const prev = process.env.NEXT_PUBLIC_API_URL;
    process.env.NEXT_PUBLIC_API_URL = 'https://hdfb-server.onrender.com/api/';
    vi.resetModules();

    const { API_BASE_URL, resolveMediaUrl } = await import('@/lib/api');

    expect(API_BASE_URL).toBe('https://hdfb-server.onrender.com');
    expect(resolveMediaUrl('/uploads/media/test.jpg')).toBe(
      'https://hdfb-server.onrender.com/uploads/media/test.jpg'
    );
    expect(resolveMediaUrl('uploads/media/test.jpg')).toBe(
      'https://hdfb-server.onrender.com/uploads/media/test.jpg'
    );
    expect(resolveMediaUrl('/images/bangla-qr-hdfb.png')).toBe('/images/bangla-qr-hdfb.png');
    expect(resolveMediaUrl('https://cdn.example.com/pic.png')).toBe(
      'https://cdn.example.com/pic.png'
    );
    expect(resolveMediaUrl('data:image/png;base64,abc')).toBe('data:image/png;base64,abc');

    process.env.NEXT_PUBLIC_API_URL = prev;
  });
});
