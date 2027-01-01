import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo.jsx';

// Public setup guide for the FlacronAI Report Agent in IBM watsonx Orchestrate.
// This is the "Documentation URL" of the IBM Partner Center listing. Every
// statement must stay true of the shipped API (backend/routes/orchestrate.js,
// backend/routes/ibmBroker.js) and of the agent package in
// integrations/ibm-orchestrate/.
const SITE_URL = 'https://flacronai.com';
const PATH = '/docs/ibm-watsonx-orchestrate';
const API_URL = 'https://api.flacronai.com';

export const IBM_AGENT_TOOLS = [
  { name: 'list_reports', scope: 'reports:read', what: 'Lists your most recent reports with their status.' },
  { name: 'get_report', scope: 'reports:read', what: 'Reads one report back, including its drafted sections.' },
  { name: 'get_report_status', scope: 'reports:read', what: 'Tells you whether a report draft has finished generating.' },
  {
    name: 'generate_report',
    scope: 'reports:generate',
    what: 'Creates a new report draft from claim details. The agent shows you the details and asks before it calls this tool; it uses one report from your monthly allowance.',
  },
  { name: 'export_report', scope: 'reports:export', what: 'Returns a short-lived PDF, DOCX or HTML download link. DOCX and HTML need a plan that includes them.' },
  { name: 'list_clients', scope: 'crm:read', what: 'Lists your CRM clients (Agency plan and above).' },
  { name: 'list_claims', scope: 'crm:read', what: 'Lists your CRM claims (Agency plan and above).' },
];

const ERRORS = [
  ['401', 'The API key is missing, wrong or was deleted. Create a new key and update the connection.'],
  ['403', 'The key lacks the scope for this tool, or your plan does not include the feature.'],
  ['404', 'The report, client or claim does not exist in your account.'],
  ['429', 'Your monthly report limit is reached, or too many requests were sent. Wait, or upgrade your plan.'],
];

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Help & Documentation', item: `${SITE_URL}/docs` },
    { '@type': 'ListItem', position: 3, name: 'IBM watsonx Orchestrate', item: `${SITE_URL}${PATH}` },
  ],
};

export default function IbmOrchestrateDocs() {
  return (
    <div className="min-h-screen bg-bg">
      <Seo
        title="FlacronAI Report Agent for IBM watsonx Orchestrate"
        description="Set up the FlacronAI Report Agent in IBM watsonx Orchestrate: link your account, create an API key, and draft, read and export inspection reports."
        path={PATH}
        jsonLd={breadcrumb}
      />
      <Navbar />
      <div className="pt-24 pb-20 px-4 max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
          <ol className="flex flex-wrap gap-1">
            <li><Link to="/" className="hover:underline">Home</Link> /</li>
            <li><Link to="/docs" className="hover:underline">Help &amp; Documentation</Link> /</li>
            <li aria-current="page" className="text-gray-700">IBM watsonx Orchestrate</li>
          </ol>
        </nav>

        <h1 className="text-3xl font-bold text-gray-900 mb-3">FlacronAI Report Agent for IBM watsonx Orchestrate</h1>
        <p className="text-gray-600 mb-10">
          The FlacronAI Report Agent lets you work with your FlacronAI inspection reports from IBM watsonx Orchestrate: draft a
          report from claim details, check its progress, read it back, export it and look up CRM clients and claims. It works only
          with your own FlacronAI account, through an API key you create and can delete at any time.
        </p>

        <div className="space-y-6">
          <section id="requirements" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">What you need</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700 text-sm leading-relaxed">
              <li>A FlacronAI account with a verified email address.</li>
              <li>
                API access: the Professional, Agency or Enterprise plan, or an account linked to the agent from the IBM Cloud catalog
                (linked accounts can create API keys on any plan).
              </li>
              <li>The CRM tools need the Agency plan or above. Your plan&apos;s monthly report limit and export formats still apply.</li>
              <li>Access to an IBM watsonx Orchestrate instance.</li>
            </ul>
          </section>

          <section id="setup" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Set up the agent</h2>
            <ol className="list-decimal pl-5 space-y-3 text-gray-700 text-sm leading-relaxed">
              <li>
                Add the FlacronAI Report Agent from the IBM Cloud catalog. Open the new resource from your IBM Cloud resource list and
                sign in to FlacronAI when asked: this links the IBM subscription to your FlacronAI account.
              </li>
              <li>
                In FlacronAI, open <strong>Settings &gt; API Keys</strong> and create a key. Give it the scopes of the tools you want to
                use (see the table below). The key is shown once; copy it.
              </li>
              <li>
                In watsonx Orchestrate, open the FlacronAI connection and enter the key. It is sent in the{' '}
                <code className="bg-gray-100 px-1 rounded">x-api-key</code> header to{' '}
                <code className="bg-gray-100 px-1 rounded">{API_URL}</code>. Each person uses their own key, so every call only sees
                that person&apos;s reports.
              </li>
              <li>Start a chat with the agent, for example: &ldquo;List my five most recent reports&rdquo;.</li>
            </ol>
          </section>

          <section id="tools" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Tools</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-700">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th scope="col" className="py-2 pr-4 font-semibold">Tool</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">API key scope</th>
                    <th scope="col" className="py-2 font-semibold">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {IBM_AGENT_TOOLS.map((t) => (
                    <tr key={t.name} className="border-b border-gray-100 align-top">
                      <td className="py-2 pr-4"><code>{t.name}</code></td>
                      <td className="py-2 pr-4"><code>{t.scope}</code></td>
                      <td className="py-2">{t.what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Developers can also import the same operations from the OpenAPI file{' '}
              <code className="bg-gray-100 px-1 rounded break-all">{`${API_URL}/api/v1/orchestrate/openapi.json`}</code>.
            </p>
          </section>

          <section id="rules" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">What the agent will and will not do</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700 text-sm leading-relaxed">
              <li>
                Reports it creates are drafts. A qualified professional must review, edit and approve every report in FlacronAI before it
                is relied on or shared. The agent cannot approve, sign, share or send a report.
              </li>
              <li>It asks you to confirm the claim details before it creates a report draft.</li>
              <li>It only states what FlacronAI returned. When a value is missing it says so instead of guessing.</li>
              <li>It does not delete anything and cannot change your plan, billing or account settings.</li>
            </ul>
          </section>

          <section id="errors" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">If a tool fails</h2>
            <ul className="space-y-2 text-gray-700 text-sm leading-relaxed">
              {ERRORS.map(([code, text]) => (
                <li key={code}><strong className="font-semibold">{code}</strong>: {text}</li>
              ))}
            </ul>
          </section>

          <section id="disconnect" className="card p-6 scroll-mt-24">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Disconnect</h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              Delete the API key in <strong>Settings &gt; API Keys</strong> to stop the agent immediately. Removing the resource in IBM
              Cloud ends the IBM subscription; your FlacronAI account and reports are kept.
            </p>
          </section>
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Help and terms</h2>
          <ul className="flex flex-wrap gap-3 text-sm">
            <li><Link to="/contact" className="text-brand-600 hover:underline">Contact support</Link></li>
            <li><Link to="/status" className="text-brand-600 hover:underline">Service status</Link></li>
            <li><Link to="/eula" className="text-brand-600 hover:underline">End User License Agreement</Link></li>
            <li><Link to="/developers" className="text-brand-600 hover:underline">API reference</Link></li>
            <li><Link to="/docs" className="text-brand-600 hover:underline">All help topics</Link></li>
          </ul>
        </section>
      </div>
      <Footer />
    </div>
  );
}
