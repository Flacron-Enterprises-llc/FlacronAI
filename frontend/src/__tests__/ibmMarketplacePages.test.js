import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EULA_SECTIONS } from '../data/eulaSections.js';

// Marketplace-readiness invariants (IBM watsonx Orchestrate listing):
// public EULA / docs / status pages exist, are routed, in the sitemap and in
// the footer; the EULA carries no billing terms; refund and hosting
// statements agree across pages.
const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const app = read('../App.jsx');
const footer = read('../components/Footer.jsx');
const sitemap = read('../../public/sitemap.xml');
const robots = read('../../public/robots.txt');

describe('marketplace public pages', () => {
  for (const path of ['/eula', '/docs', '/status']) {
    it(`${path} is routed publicly, in the sitemap, in the footer, and crawlable`, () => {
      expect(app).toMatch(new RegExp(`<Route path="${path}" element=\\{<(?!ProtectedRoute)`));
      expect(sitemap).toContain(`<loc>https://flacronai.com${path}</loc>`);
      expect(footer).toContain(`href: '${path}'`);
      const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1]);
      expect(disallowed.some((d) => path === d || path.startsWith(d + '/'))).toBe(false);
    });
  }

  it('footer links every page a marketplace reviewer needs', () => {
    for (const href of ['/terms-of-service', '/eula', '/privacy-policy', '/refund-policy', '/security', '/contact', '/docs', '/developers', '/status']) {
      expect(footer, href).toContain(`href: '${href}'`);
    }
  });

  it('each new page sets its own title, description and canonical path', () => {
    for (const [file, path] of [['Eula', '/eula'], ['Docs', '/docs'], ['Status', '/status']]) {
      const src = read(`../pages/${file}.jsx`);
      expect(src).toMatch(/<Seo[\s\S]*title="[^"]+"/);
      expect(src).toMatch(/description="[^"]{100,170}"/);
      expect(src).toContain(`path="${path}"`);
    }
  });
});

describe('EULA has no billing, payment or tax terms (IBM requirement)', () => {
  const text = EULA_SECTIONS.map((s) => `${s.title}\n${s.content}`).join('\n');
  it('mentions none of them', () => {
    expect(text).not.toMatch(/\b(price|prices|pricing|fee|fees|payment|payments|invoice|tax|taxes|refund|refunds|charge|charged|billing|billed|\$\d)/i);
  });
  it('keeps the professional-review requirement', () => {
    expect(text).toMatch(/must be reviewed, edited and approved by a qualified professional/);
  });
});

describe('refund statements agree with the Refund Policy', () => {
  const pricing = read('../pages/Pricing.jsx');
  const terms = read('../pages/TermsOfService.jsx');
  it('no "7 days full refund" promise anywhere', () => {
    for (const src of [pricing, terms, read('../pages/FAQs.jsx')]) {
      expect(src).not.toMatch(/within 7 days for a full refund/i);
    }
  });
  it('pricing FAQ states the 48-hour discretionary window', () => {
    expect(pricing).toMatch(/non-refundable[\s\S]{0,200}48 hours/);
  });
  it('terms defer to the Refund & Cancellation Policy', () => {
    expect(terms).toMatch(/\*\*Refunds:\*\*[^\n]*Refund & Cancellation Policy/);
    expect(terms).not.toMatch(/prorated credit to your account/);
  });
});

describe('hosting statements match the real deployments', () => {
  const pages = ['Security', 'Subprocessors', 'PrivacyPolicy'].map((p) => read(`../pages/${p}.jsx`));
  it('no page claims Render or Vercel hosting', () => {
    for (const src of pages) {
      expect(src).not.toMatch(/\bRender\b \(|render\.com|Vercel/);
    }
  });
  it('security and subprocessors name AWS (primary), Azure and IBM Cloud', () => {
    for (const src of pages.slice(0, 2)) {
      expect(src).toMatch(/Amazon (ECS|Web Services)/);
      expect(src).toMatch(/Azure/);
      expect(src).toMatch(/IBM Cloud/);
    }
  });
});

describe('one legal entity everywhere', () => {
  it('no page names "FlacronAI, Inc."', () => {
    for (const p of ['TermsOfService', 'PrivacyPolicy', 'DataProcessingAgreement', 'EnterpriseOnboarding', 'AcceptableUsePolicy', 'Eula']) {
      expect(read(`../pages/${p}.jsx`), p).not.toMatch(/FlacronAI,? Inc/);
    }
    expect(read('../pages/TermsOfService.jsx')).toContain('Flacron Enterprises LLC');
  });
  it('terms header does not contradict the 30-day notice clause', () => {
    const terms = read('../pages/TermsOfService.jsx');
    expect(terms).toMatch(/at least 30 days before changes take effect/);
    expect(terms).toMatch(/Material changes take effect 30 days after we give notice/);
    expect(terms).not.toMatch(/Effective: December 31, 2026/);
  });
});

describe('API access tier copy matches the server (config/tiers.js apiAccess: professional+)', () => {
  it('Settings gates API keys exactly like requireApiAccess', () => {
    expect(read('../pages/Settings.jsx')).toMatch(/apiAllowed = \['professional', 'agency', 'enterprise'\]\.includes\(tier\) \|\| ibmLinked/);
  });
  it('no copy limits API access to Agency/Enterprise', () => {
    for (const p of ['../pages/FAQs.jsx', '../pages/Developers.jsx', '../pages/ApiDocs.jsx', '../pages/Docs.jsx', '../pages/Settings.jsx', '../pages/TermsOfService.jsx', '../tour/tourSteps.js']) {
      const src = read(p);
      expect(src, p).not.toMatch(/API[^\n]{0,60}(on Agency and Enterprise plans|\(Agency and Enterprise plans\)|Agency or Enterprise|— Agency\/Enterprise|Requires Agency)/);
      expect(src, p).not.toMatch(/Starter and Professional users access FlacronAI through the web application/);
    }
  });
});

describe('one company address (Brooklyn, NY) and New York governing law', () => {
  const ADDR = '410 E 95th St, Brooklyn, NY 11212, United States';
  it('legal pages carry the official address and no Tampa/Florida', () => {
    for (const p of ['TermsOfService', 'PrivacyPolicy', 'DataProcessingAgreement', 'AcceptableUsePolicy', 'Security', 'Eula']) {
      expect(read(`../pages/${p}.jsx`), p).not.toMatch(/Tampa|Florida|Hillsborough/);
    }
    for (const p of ['PrivacyPolicy', 'DataProcessingAgreement', 'AcceptableUsePolicy', 'Security']) {
      expect(read(`../pages/${p}.jsx`), p).toContain(ADDR);
    }
    const terms = read('../pages/TermsOfService.jsx');
    expect(terms).toContain('a limited liability company based in Brooklyn, New York');
    expect(terms).toContain('the laws of the State of New York');
  });
});

describe('IBM watsonx Orchestrate agent docs page (Partner Center documentation URL)', () => {
  const PATH = '/docs/ibm-watsonx-orchestrate';
  const src = read('../pages/IbmOrchestrateDocs.jsx');
  const toolsPy = read('../../../integrations/ibm-orchestrate/tools/flacronai_tools.py');
  const agentYaml = read('../../../integrations/ibm-orchestrate/agents/flacronai_agent.yaml');

  it('is routed publicly, in the sitemap, linked from /docs and crawlable', () => {
    expect(app).toMatch(new RegExp(`<Route path="${PATH}" element=\\{<(?!ProtectedRoute)`));
    expect(sitemap).toContain(`<loc>https://flacronai.com${PATH}</loc>`);
    expect(read('../pages/Docs.jsx')).toContain(`to: '${PATH}'`);
    const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1]);
    expect(disallowed.some((d) => PATH === d || PATH.startsWith(d + '/'))).toBe(false);
  });

  it('has its own title (<= 60 chars), description, canonical path, one h1 and breadcrumb JSON-LD', () => {
    const title = src.match(/title="([^"]+)"/)[1];
    expect(title.length).toBeLessThanOrEqual(60);
    expect(src).toMatch(/description="[^"]{120,160}"/);
    expect(src).toContain("const PATH = '/docs/ibm-watsonx-orchestrate'");
    expect(src).toContain('path={PATH}');
    expect(src.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(src).toContain("'@type': 'BreadcrumbList'");
  });

  it('lists exactly the tools the agent package ships', () => {
    const pyTools = [...toolsPy.matchAll(/^def (\w+)\(/gm)].map((m) => m[1]).filter((n) => !n.startsWith('_')).sort();
    const docTools = [...src.matchAll(/name: '([a-z]+_[a-z_]+)'/g)].map((m) => m[1]).sort();
    expect(docTools).toEqual(pyTools);
    for (const t of pyTools) expect(agentYaml).toContain(t);
  });
});
