import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { APP_STORE_LINKS } from '../config/appStoreLinks.js';

const publicFile = badgeSrc => fileURLToPath(new URL(`../../public${badgeSrc}`, import.meta.url));

describe('footer app store links', () => {
  it('lists Google Play then the App Store, with the exact store URLs and accessible names', () => {
    expect(APP_STORE_LINKS.map(s => s.id)).toEqual(['google-play', 'app-store']);
    const [play, apple] = APP_STORE_LINKS;
    expect(play.href).toBe(
      'https://play.google.com/store/apps/details?id=com.flacronenterprises.flacronai'
    );
    expect(play.label).toBe('Get it on Google Play');
    expect(apple.href).toBe('https://apps.apple.com/us/app/flacronai/id6808749558');
    expect(apple.label).toBe('Download on the App Store');
  });

  it('points every badge at a static file that exists in /public', () => {
    for (const store of APP_STORE_LINKS) {
      expect(existsSync(publicFile(store.badgeSrc))).toBe(true);
      expect(store.width).toBeGreaterThan(0);
      expect(store.height).toBeGreaterThan(0);
    }
  });

  it('renders the App Store badge at least 40px high', () => {
    const apple = APP_STORE_LINKS.find(s => s.id === 'app-store');
    expect(apple.displayHeight).toBeGreaterThanOrEqual(40);
  });

  it('ships the official black App Store SVG without scripts or external references', () => {
    const svg = readFileSync(publicFile('/app-store-badge.svg'), 'utf8');
    expect(svg).toMatch(/<svg[^>]*viewBox="0 0 119\.66407 40"/);
    expect(svg).not.toMatch(/<script|on\w+=|href="https?:/i);
  });
});
