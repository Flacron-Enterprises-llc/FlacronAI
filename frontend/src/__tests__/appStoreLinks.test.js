import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { APP_STORE_LINKS } from '../config/appStoreLinks.js';

describe('footer app store links', () => {
  it('lists only Google Play, with the exact store URL and accessible name', () => {
    expect(APP_STORE_LINKS).toHaveLength(1);
    const [play] = APP_STORE_LINKS;
    expect(play.href).toBe(
      'https://play.google.com/store/apps/details?id=com.flacronenterprises.flacronai'
    );
    expect(play.label).toBe('Get it on Google Play');
  });

  it('points every badge at a static file that exists in /public', () => {
    for (const store of APP_STORE_LINKS) {
      const file = fileURLToPath(new URL(`../../public${store.badgeSrc}`, import.meta.url));
      expect(existsSync(file)).toBe(true);
      expect(store.width).toBeGreaterThan(0);
      expect(store.height).toBeGreaterThan(0);
    }
  });
});
