import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo.jsx';
import { EULA_LAST_UPDATED, EULA_SECTIONS } from '../data/eulaSections.js';

const renderPara = (para, key) => {
  const lines = para.split('\n');
  if (lines.length > 1 && lines.slice(1).every((l) => l.startsWith('- '))) {
    return (
      <div key={key}>
        <p>{lines[0]}</p>
        <ul className="list-disc ml-6 mt-2 space-y-1">
          {lines.slice(1).map((l) => <li key={l}>{l.slice(2)}</li>)}
        </ul>
      </div>
    );
  }
  const upper = para === para.toUpperCase() && para.length > 30;
  return <p key={key} className={upper ? 'text-xs uppercase text-gray-500 leading-relaxed' : ''}>{para}</p>;
};

export default function Eula() {
  return (
    <div className="min-h-screen bg-bg">
      <Seo
        title="End User License Agreement — FlacronAI"
        description="The FlacronAI End User License Agreement: license grant, restrictions, professional review of automated report drafts, ownership, warranty and liability terms."
        path="/eula"
      />
      <Navbar />
      <div className="pt-24 pb-20 px-4 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">End User License Agreement</h1>
            <p className="text-gray-600 text-sm">Last updated: {EULA_LAST_UPDATED} · Effective: {EULA_LAST_UPDATED}</p>
            <div className="mt-4 p-4 rounded-xl bg-brand-500/10 border border-brand-500/20">
              <p className="text-brand-300 text-sm">
                This EULA covers your license to use the FlacronAI software. Subscriptions, billing and refunds are covered separately in our{' '}
                <Link to="/terms-of-service" className="underline">Terms of Service</Link> and{' '}
                <Link to="/refund-policy" className="underline">Refund &amp; Cancellation Policy</Link>.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {EULA_SECTIONS.map((section) => (
              <section key={section.id} id={section.id}>
                <h2 className="text-lg font-bold text-gray-900 mb-4 scroll-mt-24">{section.title}</h2>
                <div className="text-gray-600 text-sm leading-relaxed space-y-3">
                  {section.content.split('\n\n').map((para, pi) => renderPara(para, pi))}
                </div>
              </section>
            ))}
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
