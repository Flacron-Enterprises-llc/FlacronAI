import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Seo from '../components/Seo.jsx';

// Live service status. This page reports only what it can check right now:
// it calls the public /health endpoint of the API this site is connected to.
// It deliberately shows no uptime percentages or history -- we do not publish
// an SLA or historical availability figures.
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api(\/v\d+)?$/, '');
export const HEALTH_URL = `${API_ORIGIN}/health`;

const PLATFORM_LABEL = { aws: 'Amazon Web Services', azure: 'Microsoft Azure', ibm: 'IBM Cloud' };

export default function Status() {
  const [state, setState] = useState({ phase: 'checking' });

  const check = useCallback(async () => {
    setState({ phase: 'checking' });
    const started = performance.now();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(HEALTH_URL, { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(timer);
      const body = await res.json().catch(() => ({}));
      setState({
        phase: res.ok && body.status === 'healthy' ? 'up' : 'degraded',
        httpStatus: res.status,
        platform: body.platform,
        version: typeof body.version === 'string' ? body.version.slice(0, 7) : null,
        latencyMs: Math.round(performance.now() - started),
        checkedAt: new Date(),
      });
    } catch {
      setState({ phase: 'down', checkedAt: new Date() });
    }
  }, []);

  useEffect(() => { check(); }, [check]);

  const badge = {
    checking: { text: 'Checking…', cls: 'bg-gray-100 text-gray-700', Icon: RefreshCw },
    up: { text: 'Operational', cls: 'bg-green-100 text-green-800', Icon: CheckCircle2 },
    degraded: { text: 'Degraded', cls: 'bg-amber-100 text-amber-800', Icon: AlertTriangle },
    down: { text: 'Unreachable from your browser', cls: 'bg-red-100 text-red-800', Icon: AlertTriangle },
  }[state.phase];

  return (
    <div className="min-h-screen bg-bg">
      <Seo
        title="Service Status — FlacronAI"
        description="Check the live status of the FlacronAI API from your browser, see which cloud is serving this site, and learn how to report an incident to our support team."
        path="/status"
      />
      <Navbar />
      <div className="pt-24 pb-20 px-4 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Activity className="w-7 h-7 text-brand-500" aria-hidden="true" /> Service Status
        </h1>
        <p className="text-gray-600 text-sm mb-8">
          This page runs a live check against the FlacronAI API that this website uses. It shows the result of that check only;
          we do not publish uptime percentages or a service-level agreement.
        </p>

        <section className="card p-6 mb-8" aria-live="polite">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">FlacronAI API</h2>
              <p className="text-xs text-gray-500 break-all mt-1">{HEALTH_URL}</p>
            </div>
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${badge.cls}`}>
              <badge.Icon className={`w-4 h-4 ${state.phase === 'checking' ? 'animate-spin' : ''}`} aria-hidden="true" />
              {badge.text}
            </span>
          </div>
          {state.phase !== 'checking' && (
            <dl className="grid grid-cols-2 gap-3 mt-5 text-sm">
              {state.platform && (<><dt className="text-gray-500">Served from</dt><dd className="text-gray-900">{PLATFORM_LABEL[state.platform] || state.platform}</dd></>)}
              {state.version && (<><dt className="text-gray-500">Release</dt><dd className="text-gray-900 font-mono">{state.version}</dd></>)}
              {state.latencyMs != null && (<><dt className="text-gray-500">Response time (this check)</dt><dd className="text-gray-900">{state.latencyMs} ms</dd></>)}
              {state.httpStatus && (<><dt className="text-gray-500">HTTP status</dt><dd className="text-gray-900">{state.httpStatus}</dd></>)}
              {state.checkedAt && (<><dt className="text-gray-500">Checked at</dt><dd className="text-gray-900">{state.checkedAt.toLocaleString()}</dd></>)}
            </dl>
          )}
          {state.phase === 'down' && (
            <p className="text-sm text-gray-600 mt-4">
              Your browser could not reach the API. This can be caused by your network, a browser extension or a firewall, as well as by an outage on our side.
            </p>
          )}
          <button type="button" onClick={check} disabled={state.phase === 'checking'}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium disabled:opacity-60">
            <RefreshCw className="w-4 h-4" aria-hidden="true" /> Check again
          </button>
        </section>

        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Report a problem</h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            If something is not working, email{' '}
            <a href="mailto:support@flacronenterprises.com" className="text-brand-600 underline">support@flacronenterprises.com</a>{' '}
            with your account email, what you were doing, the time it happened and any error message you saw.
            Security issues should go to{' '}
            <a href="mailto:security@flacronenterprises.com" className="text-brand-600 underline">security@flacronenterprises.com</a>{' '}
            (see our <Link to="/security" className="text-brand-600 underline">Security page</Link>).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Incidents</h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            If an incident affects your personal data, we notify you as described in our{' '}
            <Link to="/privacy-policy" className="text-brand-600 underline">Privacy Policy</Link> and{' '}
            <Link to="/data-processing-agreement" className="text-brand-600 underline">Data Processing Agreement</Link>.
            Help for common questions is in our <Link to="/docs" className="text-brand-600 underline">documentation</Link>.
          </p>
        </section>
      </div>
      <Footer />
    </div>
  );
}
