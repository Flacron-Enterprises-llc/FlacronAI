import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ORGANIZATION_JSONLD } from '../data/structuredData.js';

const footerSrc = readFileSync(fileURLToPath(new URL('../components/Footer.jsx', import.meta.url)), 'utf8');

const NEW_SOCIALS = [
  { label: 'Twitch', href: 'https://www.twitch.tv/flacronenterprises' },
  { label: 'Reddit', href: 'https://www.reddit.com/user/flacronenterprises/' },
];

describe('footer social links', () => {
  it('lists Twitch and Reddit with the exact owner-provided URLs, after Bluesky', () => {
    const bluesky = footerSrc.indexOf("label: 'Bluesky'");
    expect(bluesky).toBeGreaterThan(-1);
    for (const { label, href } of NEW_SOCIALS) {
      const line = footerSrc.split('\n').find(l => l.includes(`label: '${label}'`));
      expect(line, label).toBeDefined();
      expect(line).toContain(`href: '${href}'`);
      expect(line).toContain(`icon: ${label}Icon`);
      expect(footerSrc.indexOf(`label: '${label}'`)).toBeGreaterThan(bluesky);
    }
  });

  it('includes both profiles in Organization sameAs', () => {
    for (const { href } of NEW_SOCIALS) expect(ORGANIZATION_JSONLD.sameAs).toContain(href);
  });
});
