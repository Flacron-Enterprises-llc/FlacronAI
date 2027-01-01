import { Link } from 'react-router-dom';
import { BookOpen, FileText, Download, Users, Code2, Bot, LifeBuoy } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo.jsx';

// Public help & documentation hub. Marketplace listings (IBM watsonx
// Orchestrate, AWS, Microsoft) use this page as the "Docs URL". Keep every
// statement here true of the shipped product.
const SECTIONS = [
  {
    id: 'getting-started',
    icon: BookOpen,
    title: 'Getting started',
    items: [
      'Create an account with your email (or Google) and verify your email address. Every new account starts on the free Starter plan.',
      'Complete the short onboarding so your reports carry the right company and contact details.',
      'Open the Dashboard to start a new report, see recent reports and check how many reports you have left this month.',
    ],
  },
  {
    id: 'reports',
    icon: FileText,
    title: 'Creating a report draft',
    items: [
      'Choose the report type (Initial, Supplemental, Final or Re-Inspection) and the loss type (for example Water Damage, Fire, Wind, Hail, Mold or Vandalism).',
      'Enter the claim details and your inspection notes, then upload damage photos. The number of photos per report depends on your plan.',
      'Select Generate Report. The draft is created from the information and photos you submitted.',
      'Review and edit every section. Drafts can contain errors: a qualified professional must review and approve each report before it is relied on or shared.',
    ],
  },
  {
    id: 'exports',
    icon: Download,
    title: 'Exporting and sharing',
    items: [
      'Export a report as PDF on every plan. Professional, Agency and Enterprise plans can also export DOCX and HTML, without a watermark.',
      'Create a shared link to let someone view a report without an account, and set when the link expires.',
    ],
  },
  {
    id: 'teams',
    icon: Users,
    title: 'CRM, teams and white-label',
    items: [
      'Agency and Enterprise plans include the CRM: keep clients and claims and link them to reports.',
      'Enterprise plans add team management, organization administration, audit logs and the white-label portal.',
    ],
  },
  {
    id: 'api',
    icon: Code2,
    title: 'API',
    items: [
      'Create an API key under Settings > API Keys (Professional, Agency and Enterprise plans, or any plan linked through IBM Cloud). Send it in the x-api-key header.',
      'The full API reference, OpenAPI file and Postman collection are on the Developers page.',
    ],
    link: { to: '/developers', label: 'Open the API reference' },
  },
  {
    id: 'ibm-orchestrate',
    icon: Bot,
    title: 'FlacronAI Report Agent for IBM watsonx Orchestrate',
    items: [
      'Add the FlacronAI Report Agent from the IBM Cloud catalog, then open it from your IBM Cloud resource list to link it to your FlacronAI account.',
      'Create a FlacronAI API key and enter it in the agent\'s FlacronAI connection in watsonx Orchestrate (sent as the x-api-key header).',
      'The agent can draft a report from claim details, check its progress, read it back and export it as PDF, DOCX or HTML. CRM tools (clients and claims) need the Agency plan or above.',
      'You can disconnect the agent at any time by deleting its API key in FlacronAI.',
    ],
    link: { to: '/docs/ibm-watsonx-orchestrate', label: 'Step-by-step setup and tool list' },
  },
  {
    id: 'account',
    icon: LifeBuoy,
    title: 'Account, billing and support',
    items: [
      'Change your plan or cancel from the Subscriptions page. Cancelling keeps your paid features until the end of the period you paid for.',
      'Delete your account from Settings. See Account Deletion for what is removed and what is kept.',
      'For help, contact support@flacronenterprises.com or use the contact form. You can check the live API status on the Status page.',
    ],
  },
];

const LINKS = [
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact support' },
  { to: '/status', label: 'Service status' },
  { to: '/account-deletion', label: 'Account deletion' },
  { to: '/refund-policy', label: 'Refund & Cancellation Policy' },
  { to: '/security', label: 'Security' },
];

export default function Docs() {
  return (
    <div className="min-h-screen bg-bg">
      <Seo
        title="Help & Documentation — FlacronAI"
        description="How to use FlacronAI: create and review inspection report drafts, export and share them, use the CRM and API, and connect the IBM watsonx Orchestrate agent."
        path="/docs"
      />
      <Navbar />
      <div className="pt-24 pb-20 px-4 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Help &amp; Documentation</h1>
        <p className="text-gray-600 mb-10">
          Everything you need to start drafting inspection reports with FlacronAI. FlacronAI produces drafts that a qualified professional reviews,
          edits and approves.
        </p>

        <nav aria-label="On this page" className="mb-10 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="text-sm px-3 py-1.5 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100">
              {s.title}
            </a>
          ))}
        </nav>

        <div className="space-y-6">
          {SECTIONS.map(({ id, icon: Icon, title, items, link }) => (
            <section key={id} id={id} className="card p-6 scroll-mt-24">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Icon className="w-5 h-5 text-brand-500" aria-hidden="true" /> {title}
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-gray-700 text-sm leading-relaxed">
                {items.map((t) => <li key={t}>{t}</li>)}
              </ul>
              {link && (
                <Link to={link.to} className="inline-block mt-4 text-sm font-medium text-brand-600 hover:underline">{link.label} →</Link>
              )}
            </section>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">More help</h2>
          <ul className="flex flex-wrap gap-3">
            {LINKS.map((l) => (
              <li key={l.to}><Link to={l.to} className="text-sm text-brand-600 hover:underline">{l.label}</Link></li>
            ))}
          </ul>
        </section>
      </div>
      <Footer />
    </div>
  );
}
