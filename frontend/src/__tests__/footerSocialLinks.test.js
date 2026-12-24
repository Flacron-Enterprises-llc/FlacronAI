import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ORGANIZATION_JSONLD } from '../data/structuredData.js';

const footerSrc = readFileSync(fileURLToPath(new URL('../components/Footer.jsx', import.meta.url)), 'utf8');

// The full official Flacron Enterprises set (owner-provided, exact URLs).
const OFFICIAL_SOCIALS = [
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61579538447653' },
  { label: 'Instagram', href: 'https://www.instagram.com/flacronenterprisesllc/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/109062090' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/rodrigue0435' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@flacronenterprises' },
  { label: 'YouTube', href: 'https://www.youtube.com/@FlacronEnterprises' },
  { label: 'X', href: 'https://x.com/flacron14958' },
  { label: 'Twitch', href: 'https://www.twitch.tv/flacronenterprises' },
  { label: 'Reddit', href: 'https://www.reddit.com/user/flacronenterprises/' },
  { label: 'Bluesky', href: 'https://bsky.app/profile/flacronenterprises.com' },
];

describe('footer social links', () => {
  it('lists all 10 official profiles with the exact owner-provided URLs and an icon each', () => {
    for (const { label, href } of OFFICIAL_SOCIALS) {
      const line = footerSrc.split('\n').find(l => l.includes(`label: '${label}'`) && l.includes('icon:'));
      expect(line, label).toBeDefined();
      expect(line).toContain(`href: '${href}'`);
      expect(line).toContain(`icon: ${label}Icon`);
    }
    expect(footerSrc.match(/icon: \w+Icon,\s+href:/g)).toHaveLength(OFFICIAL_SOCIALS.length);
  });

  it('lists exactly the official profiles in Organization sameAs', () => {
    expect([...ORGANIZATION_JSONLD.sameAs].sort()).toEqual(OFFICIAL_SOCIALS.map(s => s.href).sort());
  });
});
