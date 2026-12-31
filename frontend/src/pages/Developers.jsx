import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Code, Key, Webhook, ArrowRight, Copy, Check, Terminal, BookOpen, Shield, BarChart2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo.jsx';
import { ORGANIZATION_JSONLD } from '../data/structuredData.js';

const CURL_EXAMPLE = `curl -X POST https://YOUR_API_BASE_URL/api/reports/generate \\
  -H "X-API-Key: flac_live_xxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: multipart/form-data" \\
  -F "claimNumber=CLM-2024-001" \\
  -F "insuredName=John Smith" \\
  -F "propertyAddress=123 Main St, Springfield, IL 62701" \\
  -F "lossDate=2024-01-15" \\
  -F "lossType=Water Damage" \\
  -F "reportType=Initial" \\
  -F "photos=@kitchen_damage.jpg" \\
  -F "photos=@bathroom_damage.jpg"`;

const RESPONSE_EXAMPLE = `{
  "report": {
    "_id": "64f8abc123def456",
    "claimNumber": "CLM-2024-001",
    "insuredName": "John Smith",
    "lossType": "Water Damage",
    "status": "completed",
    "qualityScore": 94,
    "aiModel": "FlacronAI",
    "content": "INSURANCE CLAIM REPORT\\n\\nClaim Number: CLM-2024-001\\n...",
    "createdAt": "2024-01-16T10:30:00.000Z"
  }
}`;

const ORCHESTRATE_API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api(\/v\d+)?$/, '');

const STEPS = [
  {
    step: '01',
    title: 'Get Your API Key',
    desc: 'Sign up for a Professional, Agency or Enterprise plan and navigate to Settings > API Keys. Create a named key for your application. The key is shown once — store it securely.',
    code: `# Store securely as an environment variable
export FLACRON_API_KEY="flac_live_xxxxxxxxxxxx"`,
    icon: Key,
  },
  {
    step: '02',
    title: 'Make Your First Request',
    desc: 'Pass your API key in the X-API-Key header to authenticate integration requests. Generate your first report by sending claim data and damage photos.',
    code: CURL_EXAMPLE,
    icon: Terminal,
  },
  {
    step: '03',
    title: 'Handle the Response',
    desc: 'The API returns a structured report object with the generated content, quality score, and metadata. Generation time depends on the number of photos submitted.',
    code: RESPONSE_EXAMPLE,
    icon: Code,
  },
];

const FEATURES = [
  {
    icon: Code,
    title: 'RESTful API',
    desc: 'Clean, predictable REST endpoints with JSON responses. Supports multipart/form-data for photo uploads. Comprehensive error messages with HTTP status codes.',
    color: 'text-brand-400 bg-brand-500/10',
  },
  {
    icon: Key,
    title: 'API Keys',
    desc: 'Create multiple named API keys for different environments (dev, staging, production). Keys are stored hashed and can be revoked instantly from the dashboard.',
    color: 'text-amber-400 bg-amber-500/10',
  },
  {
    icon: BarChart2,
    title: 'Rate Limiting',
    desc: 'Fair-use limits keep the platform responsive: 100 requests per 15 minutes API-wide and 10 per minute on report generation endpoints, with standard rate-limit headers on every response.',
    color: 'text-brand-400 bg-brand-500/10',
  },
  {
    icon: Webhook,
    title: 'Multi-Format Export',
    desc: 'Generate a report once, export it as PDF, DOCX, or HTML through the export endpoint — the same formats available in the dashboard.',
    color: 'text-green-400 bg-green-500/10',
  },
  {
    icon: Shield,
    title: 'Secure by Design',
    desc: 'All API traffic runs over HTTPS. Every request is authenticated with Firebase Auth or an API key, and stored keys are SHA-256 hashed — never kept in plain text.',
    color: 'text-amber-400 bg-amber-500/10',
  },
  {
    icon: BookOpen,
    title: 'Full Documentation',
    desc: 'Complete API reference with request/response schemas, code examples in cURL, JavaScript, and Python, rate limit tables, and error code explanations.',
    color: 'text-red-400 bg-red-500/10',
  },
];

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative">
      <pre tabIndex={0} role="region" aria-label="Code example" className="bg-gray-300 border border-gray-200 rounded-xl p-4 overflow-x-auto text-xs font-mono leading-relaxed text-green-300">
        <code>{code}</code>
      </pre>
      <button onClick={handleCopy} aria-label={copied ? 'Copied' : 'Copy code'} title="Copy code" className="absolute top-3 right-3 p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-gray-900 transition-colors">
        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function Developers() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg">
      <Seo title="Developer API — FlacronAI" description="Integrate automated insurance report generation into your tools: REST API with API-key auth, JSON responses, and PDF, DOCX and HTML export." path="/developers" jsonLd={ORGANIZATION_JSONLD} />
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-20 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6">
            <Code className="w-4 h-4" /> Developer Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Build with the <span className="gradient-text">FlacronAI API</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-10">
            Integrate automated insurance claim report generation directly into your applications. REST API, API keys, multi-format export, and full documentation.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => navigate('/pricing')} className="btn-primary flex items-center gap-2">
              Get API Access <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div className="flex flex-wrap justify-center gap-8 mt-16"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {/* Verifiable product facts only (Golden Rule #1) */}
          {[
            { label: 'Auth Methods', value: '2' },
            { label: 'Export Formats', value: '3' },
            { label: 'Photos per Report', value: '100' },
            { label: 'Response Format', value: 'JSON' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-gray-500 text-sm mt-0.5">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Quick Start */}
      <section className="py-20 px-4 bg-surface border-y border-gray-200 overflow-x-hidden">
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Quick Start Guide</h2>
            <p className="text-gray-600">Follow the authenticated workflow to create and retrieve an automated draft report.</p>
          </motion.div>

          <div className="space-y-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div key={i} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}>
                  <div className={`${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl font-black text-gray-900/10">{step.step}</span>
                      <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-brand-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">{step.desc}</p>
                  </div>
                  <div className={`${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <CodeBlock code={step.code} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Developer-First Platform</h2>
            <p className="text-gray-600">Everything you need to build a production-ready integration.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} className="card p-5"
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <div className={`w-10 h-10 rounded-xl ${f.color.split(' ')[1]} flex items-center justify-center mb-4`}>
                    <Icon className={`w-5 h-5 ${f.color.split(' ')[0]}`} />
                  </div>
                  <h3 className="text-gray-900 font-semibold mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="ibm-orchestrate" className="py-20 px-4">
        <motion.div className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Use FlacronAI in IBM watsonx Orchestrate</h2>
          <p className="text-gray-600 mb-6">
            Add the FlacronAI agent from the IBM Cloud catalog. Open it from your IBM Cloud resource list to link it to your
            FlacronAI account, then create an API key under Settings &gt; API. Accounts linked through IBM can create API keys on any plan.
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-gray-700 mb-6">
            <li>In watsonx Orchestrate, choose <strong>Import tools from OpenAPI</strong>.</li>
            <li>Use the tools file: <code className="bg-gray-100 px-1 rounded break-all">{`${ORCHESTRATE_API_BASE}/api/v1/orchestrate/openapi.json`}</code></li>
            <li>Connect with an API key sent in the <code className="bg-gray-100 px-1 rounded">x-api-key</code> header.</li>
          </ol>
          <p className="text-gray-700 mb-2 font-semibold">Tools</p>
          <ul className="list-disc pl-5 space-y-1 text-gray-700 mb-6">
            <li>generateReport, getReportStatus, getReport, listReports: create a report with Super Intelligence and read it back.</li>
            <li>exportReport: get a PDF, DOCX or HTML download link.</li>
            <li>listClients, createClient, listClaims, createClaim: CRM (Agency plan and above).</li>
          </ul>
          <p className="text-gray-600">
            Plans on IBM: <strong>Free</strong> uses your FlacronAI plan limits. <strong>Starter</strong> is billed by IBM at
            US$25 per pack of 5 report generations, and your FlacronAI monthly report limit does not apply.
          </p>
        </motion.div>
      </section>

      <section className="py-20 px-4 bg-surface border-t border-gray-200">
        <motion.div className="max-w-2xl mx-auto text-center"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Build?</h2>
          <p className="text-gray-600 mb-8">API-key access is available on the Professional, Agency and Enterprise plans. Choose the plan that matches your integration needs.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => navigate('/pricing')} className="btn-primary flex items-center gap-2">
              View API Plans <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
