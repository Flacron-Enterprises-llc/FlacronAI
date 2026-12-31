import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  User, Lock, Key, Bell, CreditCard, Eye, EyeOff, Plus,
  Trash2, Copy, Check, AlertTriangle, ExternalLink, Download, X,
  Shield, ShieldCheck, RefreshCw, Mail, History, MapPin, Monitor,
  Building2, Palette, Database, Info, LifeBuoy, PlayCircle, MessageCircle, BookOpen,
} from 'lucide-react';
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from '../config/firebase.js';
import Navbar from '../components/Navbar';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatStatus } from '../utils/formatStatus';
import useEscapeToClose from '../hooks/useEscapeToClose';
import { useAuth } from '../context/AuthContext';
import { usersAPI, paymentAPI, authAPI, reportsAPI, clearMfaAssertion } from '../services/api';
import { API_KEY_SCOPES, DEFAULT_API_KEY_SCOPES, formatApiScope } from '../data/apiScopes';
import { validatePassword, PASSWORD_REQUIREMENTS_HINT } from '../utils/passwordValidation.js';
import { startProductTour } from '../tour/tourEvents.js';
import {
  getDeletionMethod, deleteAccountWithReauth, describeDeletionError, SUBSCRIPTION_WARNING, PROVIDER_LABEL,
} from '../utils/accountDeletion.js';

// Phase 18 (Settings Completion): the spec's 7-tab structure (Profile/
// Organization/Branding/Notifications/Security/Data/API), plus the
// pre-existing Billing tab kept as-is (not part of the spec's named 7, but a
// real, working, already-tested feature -- preserving it, not folding it in,
// per "preserve existing functionality").
const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'organization', label: 'Organization', icon: Building2 },
  { id: 'branding', label: 'Branding', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'api-keys', label: 'API', icon: Key },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'help', label: 'Help', icon: LifeBuoy },
];

function KeyModal({ apiKey, onClose }) {
  const [copied, setCopied] = useState(false);
  useEscapeToClose(onClose);
  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}>
      <motion.div className="card w-full max-w-md p-6" role="dialog" aria-modal="true" aria-labelledby="key-modal-title"
        initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 id="key-modal-title" className="text-lg font-bold text-gray-900">API Key Created</h2>
          <button onClick={onClose} aria-label="Close" title="Close"><X className="w-5 h-5 text-gray-600" /></button>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-amber-800 text-sm">Copy this key now. It will never be shown again.</p>
        </div>
        <div className="bg-gray-200 rounded-xl p-3 font-mono text-sm text-brand-800 break-all mb-4">{apiKey}</div>
        <div className="flex gap-3">
          <button onClick={handleCopy} className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm py-2">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Key'}
          </button>
          <button onClick={onClose} className="btn-secondary text-sm py-2 px-4">Done</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CancelModal({ onConfirm, onClose, loading }) {
  useEscapeToClose(onClose, !loading, true);
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}>
      <motion.div className="card w-full max-w-sm p-6" role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title"
        initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        onClick={e => e.stopPropagation()}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <h2 id="cancel-modal-title" className="text-lg font-bold text-gray-900 mb-2">Cancel Subscription?</h2>
          <p className="text-gray-600 text-sm">Your plan will remain active until the end of the billing period. You will be moved to the Starter plan.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm py-2">Keep Plan</button>
          <button onClick={onConfirm} disabled={loading} className="btn-danger flex-1 text-sm py-2">
            {loading ? 'Cancelling...' : 'Yes, Cancel'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DeleteAccountModal({ method, onConfirm, onClose, loading }) {
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const needsPassword = method === 'password';
  const canSubmit = method !== 'unsupported' && (!needsPassword || password.length > 0) && confirmText === 'DELETE';
  useEscapeToClose(onClose, !loading, true);
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}>
      <motion.div className="card w-full max-w-sm p-6" role="dialog" aria-modal="true" aria-labelledby="delete-account-title"
        initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        onClick={e => e.stopPropagation()}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <h2 id="delete-account-title" className="text-lg font-bold text-gray-900 mb-2">Delete Your Account?</h2>
          <p className="text-gray-600 text-sm">This permanently deletes your account, all reports, photos, exports, templates, and API keys. This cannot be undone.</p>
          <p className="text-gray-600 text-sm mt-2">{SUBSCRIPTION_WARNING}</p>
          <p className="text-gray-600 text-sm mt-2">
            Billing records, security logs and a minimal deletion record are kept.{' '}
            <a href="/account-deletion" target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">What is deleted and kept</a>
          </p>
        </div>
        <div className="space-y-3 mb-6">
          {needsPassword && (
            <div>
              <label className="label" htmlFor="delete-account-password">Current Password</label>
              <input id="delete-account-password" type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
          )}
          {(method === 'google' || method === 'apple') && (
            <p className="text-gray-600 text-sm">You&apos;ll confirm it&apos;s you by signing in with {PROVIDER_LABEL[method]} in a pop-up window.</p>
          )}
          {method === 'unsupported' && (
            <p className="text-red-600 text-sm" role="alert">{describeDeletionError({ code: 'DELETION_METHOD_UNSUPPORTED' }).message}</p>
          )}
          <div>
            <label className="label" htmlFor="delete-account-confirm">Type DELETE to confirm</label>
            <input id="delete-account-confirm" type="text" className="input" value={confirmText} onChange={e => setConfirmText(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm py-2">Cancel</button>
          <button onClick={() => onConfirm(password)} disabled={!canSubmit || loading} className="btn-danger flex-1 text-sm py-2 disabled:opacity-50">
            {loading ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Settings() {
  const { userProfile, tier, refreshProfile, logout, markMfaVerified } = useAuth();
  // IBM Cloud catalog subscribers get API keys on any plan (for watsonx Orchestrate).
  const ibmLinked = Boolean(userProfile?.ibmInstanceId && userProfile?.ibmStatus === 'active');
  // Mirrors the server: config/tiers.js apiAccess (professional, agency, enterprise) + IBM-linked accounts (middleware/auth.js requireApiAccess).
  const apiAllowed = ['professional', 'agency', 'enterprise'].includes(tier) || ibmLinked;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Phase 16: allows a deep link (e.g. from /integrations' "Manage API Keys")
  // to land directly on a specific tab instead of always defaulting to Profile.
  const [activeTab, setActiveTab] = useState(() => {
    const requested = searchParams.get('tab');
    return TABS.some((t) => t.id === requested) ? requested : 'profile';
  });

  // Profile state (Phase 18: company/address moved to the Organization tab --
  // see orgForm below -- since they're really org-scoped, not per-person).
  const [profileForm, setProfileForm] = useState({ displayName: '', phone: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  // Organization state (Phase 18) -- shared by both the Organization tab
  // (company/website/industry/address/timezone) and the Branding tab
  // (reportFooter also lives here, same endpoint, same canManageTeam gate).
  // A solo account is its own organization, so this behaves exactly like the
  // old personal company/address fields did for every non-team account.
  const [orgForm, setOrgForm] = useState({ company: '', website: '', industry: '', address: '', timezone: '', reportFooter: '' });
  const [orgCanEdit, setOrgCanEdit] = useState(true);
  const [orgLoading, setOrgLoading] = useState(false);
  const [orgError, setOrgError] = useState(false);
  const [orgSaving, setOrgSaving] = useState(false);

  const fetchOrganization = useCallback(() => {
    setOrgLoading(true);
    setOrgError(false);
    usersAPI.getOrganization()
      .then((res) => {
        setOrgForm((prev) => ({ ...prev, ...res.data.organization }));
        setOrgCanEdit(!!res.data.canEdit);
      })
      .catch(() => setOrgError(true))
      .finally(() => setOrgLoading(false));
  }, []);

  const handleOrgSave = async () => {
    setOrgSaving(true);
    try {
      await usersAPI.updateOrganization(orgForm);
      toast.success('Organization info updated');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update organization info');
    } finally {
      setOrgSaving(false);
    }
  };

  // Data tab state (Phase 18)
  const [exportLoading, setExportLoading] = useState(false);
  const [showDeleteArchivedModal, setShowDeleteArchivedModal] = useState(false);
  const [deleteArchivedLoading, setDeleteArchivedLoading] = useState(false);

  const handleExportData = async () => {
    setExportLoading(true);
    try {
      const res = await usersAPI.exportData();
      const blob = new Blob([JSON.stringify(res.data.export, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flacronai-account-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Your data export has downloaded');
    } catch {
      toast.error('Failed to export account data');
    } finally {
      setExportLoading(false);
    }
  };

  const handleDeleteAllArchived = async () => {
    setDeleteArchivedLoading(true);
    try {
      const res = await reportsAPI.deleteAllArchived();
      const count = res.data.deletedCount ?? 0;
      toast.success(count > 0 ? `${count} archived report(s) permanently deleted` : 'No archived reports to delete');
      setShowDeleteArchivedModal(false);
    } catch {
      toast.error('Failed to delete archived reports');
    } finally {
      setDeleteArchivedLoading(false);
    }
  };

  // Security state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [pwLoading, setPwLoading] = useState(false);
  const [resetEmailLoading, setResetEmailLoading] = useState(false);

  // API Keys state
  const [apiKeys, setApiKeys] = useState([]);
  const [keysLoading, setKeysLoading] = useState(false);
  const [keysError, setKeysError] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState(DEFAULT_API_KEY_SCOPES);
  const [createdKey, setCreatedKey] = useState(null);
  const [creatingKey, setCreatingKey] = useState(false);
  const [revokeKeyId, setRevokeKeyId] = useState(null);
  const [revokeKeyLoading, setRevokeKeyLoading] = useState(false);

  // Notifications state (Phase 18: expanded from 3 to the full spec'd 6)
  const [notifications, setNotifications] = useState({
    reportCompleted: true, analysisCompleted: true, reviewRequested: true,
    reportApproved: true, reportShared: true, billing: true,
  });
  const [notifSaving, setNotifSaving] = useState(false);

  // Billing state
  const [subscription, setSubscription] = useState(null);
  const [usage, setUsage] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // MFA state
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mfaSetupData, setMfaSetupData] = useState(null); // { secret, qrCode } while mid-enrollment
  const [mfaCode, setMfaCode] = useState('');
  const [mfaDisablePassword, setMfaDisablePassword] = useState('');
  const [mfaRecoveryCodes, setMfaRecoveryCodes] = useState([]);
  const [mfaLoading, setMfaLoading] = useState(false);

  // Login History state (Phase 17) -- real data backing the "Login History"
  // claim that Security.jsx's public page has always made about this exact
  // location; personal-only (the caller's own uid), available on every tier.
  const [loginHistory, setLoginHistory] = useState(null);
  const [loginHistoryLoading, setLoginHistoryLoading] = useState(false);
  const [loginHistoryError, setLoginHistoryError] = useState(false);
  const [loginHistoryPage, setLoginHistoryPage] = useState(1);

  const fetchLoginHistory = useCallback((page = 1) => {
    setLoginHistoryLoading(true);
    setLoginHistoryError(false);
    usersAPI.getLoginHistory({ page, limit: 10 })
      .then((res) => { setLoginHistory(res.data); setLoginHistoryPage(page); })
      .catch(() => setLoginHistoryError(true))
      .finally(() => setLoginHistoryLoading(false));
  }, []);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        displayName: userProfile.displayName || '',
        phone: userProfile.phone || '',
      });
      setNotifications((prev) => ({ ...prev, ...(userProfile.notifications || {}) }));
    }
  }, [userProfile]);

  useEffect(() => {
    if (activeTab === 'api-keys' && apiAllowed) fetchApiKeys();
    if (activeTab === 'billing') fetchBilling();
    if (activeTab === 'security') {
      authAPI.mfaStatus().then(res => setMfaEnabled(!!res.data.mfaEnabled)).catch(() => {});
      fetchLoginHistory(1);
    }
    if (activeTab === 'organization' || activeTab === 'branding') fetchOrganization();
  }, [activeTab, tier, apiAllowed, fetchLoginHistory, fetchOrganization]);

  const fetchApiKeys = async () => {
    setKeysLoading(true);
    setKeysError(false);
    try {
      const res = await usersAPI.getApiKeys();
      const keys = res.data.apiKeys || res.data;
      setApiKeys(Array.isArray(keys) ? keys : []);
    } catch {
      toast.error('Failed to load API keys');
      setKeysError(true);
    }
    finally { setKeysLoading(false); }
  };

  const fetchBilling = async () => {
    setBillingLoading(true);
    setBillingError(false);
    try {
      const [subRes, invRes, usageRes] = await Promise.all([
        paymentAPI.getSubscription(),
        paymentAPI.getInvoices(),
        usersAPI.getUsage(),
      ]);
      setSubscription(subRes.data.subscription ?? null);
      setInvoices(invRes.data.invoices || invRes.data || []);
      setUsage(usageRes.data.usage ?? null);
    } catch {
      toast.error('Failed to load billing info');
      setBillingError(true);
    }
    finally { setBillingLoading(false); }
  };

  const handleProfileSave = async () => {
    setProfileLoading(true);
    try {
      await usersAPI.updateProfile(profileForm);
      await refreshProfile();
      toast.success('Profile updated successfully');
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to update profile';
      toast.error(msg);
    } finally { setProfileLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwForm.currentPassword) { toast.error('Enter your current password'); return; }
    if (!pwForm.newPassword) { toast.error('Enter a new password'); return; }
    const { valid, message } = validatePassword(pwForm.newPassword);
    if (!valid) { toast.error(message); return; }
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('New passwords do not match'); return; }
    if (pwForm.currentPassword === pwForm.newPassword) { toast.error('New password must be different from current password'); return; }

    setPwLoading(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Not authenticated');

      const hasEmailProvider = currentUser.providerData.some(p => p.providerId === 'password');
      if (!hasEmailProvider) {
        toast.error('Your account uses Google sign-in. Use "Send Reset Email" below to set a password.');
        return;
      }

      // Firebase recent-login protection: reauthentication proves the caller knows the
      // current password. The backend endpoint below trusts the already-authenticated
      // session and does not re-check the current password itself (confirmed by reading
      // backend/routes/users.js's PUT /users/change-password: it takes only `newPassword`,
      // no `currentPassword` field, no server-side verifyPassword() call) -- but it now DOES
      // independently verify, server-side, that a reauthentication like this one happened
      // recently (middleware/auth.js's requireRecentAuth, checked against the ID token's own
      // auth_time claim -- see AUTHENTICATION_ARCHITECTURE.md §12.3). This must happen, and
      // succeed, before any password mutation is attempted, and the current password is
      // still the live one at this point -- nothing below has changed it yet.
      const credential = EmailAuthProvider.credential(currentUser.email, pwForm.currentPassword);
      await reauthenticateWithCredential(currentUser, credential);

      // Force a fresh Firebase ID token so its auth_time claim actually reflects the
      // reauthentication that just happened -- the backend's requireRecentAuth middleware
      // checks that claim server-side and would otherwise see whatever auth_time was on a
      // previously cached token (possibly from well before this form was even opened).
      // getIdToken(true) updates the SDK's cached token synchronously, so the very next
      // (non-forced) getIdToken() call inside api.js's request interceptor -- the one that
      // actually attaches the Authorization header below -- returns this same fresh token
      // rather than an older cached one.
      await currentUser.getIdToken(true);

      // The backend is the SINGLE authority for the actual password mutation (Admin SDK
      // getAuth().updateUser, confirmed by reading that route) and the session-revocation
      // side effect (tokenVersion + tokenValidAfter bump) -- see
      // AUTHENTICATION_ARCHITECTURE.md §12.3. There is deliberately no client-side
      // updatePassword() call here: calling both would change the password twice for one
      // user action. A failure here must NOT be swallowed and must NOT show success -- the
      // password has not actually changed if this rejects, so the user stays on the form
      // with a real, actionable error.
      try {
        await usersAPI.changePassword(pwForm.newPassword);
      } catch (err) {
        if (err.response?.data?.code === 'RECENT_LOGIN_REQUIRED') {
          toast.error('Your sign-in needs to be freshly verified for this. Please try again.');
        } else {
          toast.error(err.response?.data?.error || 'Failed to update your password on the server. Please try again.');
        }
        return;
      }

      // Reached only after the backend has confirmed the password was actually changed.
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      // Drop the local MFA assertion too -- client-side hygiene to match the server-side
      // tokenVersion/tokenValidAfter revocation the backend call above already performed.
      clearMfaAssertion();
      toast.success('Password changed. Please sign in again with your new password.');
      // The backend call above already revoked this session's Firebase ID token
      // server-side (tokenValidAfter bump) -- the token still cached in this tab would
      // start failing TOKEN_REVOKED on its very next authenticated request anyway, so
      // sign out locally now and send the user to a clean sign-in rather than leaving
      // them on a page whose session is already dead from the server's point of view.
      await logout();
      navigate('/login');
      return;
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        toast.error('Current password is incorrect');
      } else if (err.code === 'auth/weak-password') {
        toast.error(`New password is too weak — ${PASSWORD_REQUIREMENTS_HINT}`);
      } else if (err.code === 'auth/too-many-requests') {
        toast.error('Too many attempts. Please try again later.');
      } else if (err.code === 'auth/requires-recent-login') {
        toast.error('Session expired. Please sign out and sign in again, then retry.');
      } else {
        toast.error(err.message || 'Failed to change password');
      }
    } finally {
      setPwLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser?.email) { toast.error('No email address found on your account'); return; }
    setResetEmailLoading(true);
    try {
      await authAPI.forgotPassword(currentUser.email);
      toast.success(`Reset email sent to ${currentUser.email}`);
    } catch (err) {
      if (err?.response?.status === 429) {
        toast.error('Too many requests. Please wait a few minutes and try again.');
      } else {
        toast.error(err?.response?.data?.error || err.message || 'Failed to send reset email');
      }
    } finally {
      setResetEmailLoading(false);
    }
  };

  const handleCreateKey = async () => {
    if (!newKeyName.trim()) { toast.error('Enter a name for the API key'); return; }
    if (newKeyScopes.length === 0) { toast.error('Select at least one permission'); return; }
    setCreatingKey(true);
    try {
      const res = await usersAPI.createApiKey(newKeyName.trim(), newKeyScopes);
      setCreatedKey(res.data.key || res.data.apiKey);
      setNewKeyName('');
      setNewKeyScopes(DEFAULT_API_KEY_SCOPES);
      fetchApiKeys();
    } catch { toast.error('Failed to create API key'); }
    finally { setCreatingKey(false); }
  };

  const handleRevokeKey = (keyId) => setRevokeKeyId(keyId);

  const confirmRevokeKey = async () => {
    setRevokeKeyLoading(true);
    try {
      await usersAPI.revokeApiKey(revokeKeyId);
      toast.success('API key revoked');
      fetchApiKeys();
      setRevokeKeyId(null);
    } catch { toast.error('Failed to revoke key'); }
    finally { setRevokeKeyLoading(false); }
  };

  const handleNotifSave = async () => {
    setNotifSaving(true);
    try {
      await usersAPI.updateProfile({ notifications });
      toast.success('Notification settings saved');
    } catch { toast.error('Failed to save settings'); }
    finally { setNotifSaving(false); }
  };

  const handleCancelSubscription = async () => {
    setCancelLoading(true);
    try {
      await paymentAPI.cancelSubscription();
      toast.success('Subscription cancelled. Your plan remains active until the period ends.');
      setShowCancelModal(false);
      fetchBilling();
    } catch { toast.error('Failed to cancel subscription'); }
    finally { setCancelLoading(false); }
  };

  // Mobile Phase 10: Google/Apple accounts re-confirm with their provider (recent
  // sign-in + "DELETE"); email accounts keep the password path. See utils/accountDeletion.js.
  const handleDeleteAccount = async (password) => {
    setDeleteLoading(true);
    const finishSignedOut = async () => {
      setShowDeleteModal(false);
      clearMfaAssertion();
      await logout();
      navigate('/');
    };
    try {
      const res = await deleteAccountWithReauth(auth.currentUser, { password }, usersAPI.deleteAccount);
      const store = res?.data?.subscriptionsStillBilling?.store;
      toast.success('Your account has been deleted');
      if (store) {
        const where = store === 'ios' ? 'App Store' : 'Google Play';
        toast(`Your ${where} subscription is still active. Cancel it in ${where} to stop future charges.`, { duration: 10000 });
      }
      await finishSignedOut();
    } catch (err) {
      const { message, deleted } = describeDeletionError(err);
      if (deleted) {
        toast.success(message);
        await finishSignedOut();
      } else {
        toast.error(message);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleMfaSetupStart = async () => {
    setMfaLoading(true);
    try {
      const res = await authAPI.mfaSetup();
      setMfaSetupData({ secret: res.data.secret, qrCode: res.data.qrCode });
    } catch {
      toast.error('Failed to start two-factor setup');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleMfaConfirm = async () => {
    if (mfaCode.length < 6) return;
    setMfaLoading(true);
    try {
      const res = await authAPI.mfaVerifySetup(mfaCode);
      toast.success('Two-factor authentication enabled');
      setMfaEnabled(true);
      setMfaSetupData(null);
      setMfaCode('');
      setMfaRecoveryCodes(res.data.recoveryCodes || []);
      // mfaEnabled just flipped true server-side -- authenticateToken will now require
      // an assertion on every protected route for this account, so store the one
      // verify-setup issues additively (via the same markMfaVerified path MfaGate uses,
      // so AuthContext's mfaVerified also becomes true -- otherwise userProfile's next
      // refresh would show mfaEnabled: true with mfaVerified still false and immediately
      // re-prompt for a code the user just finished entering).
      markMfaVerified(res.data.mfaAssertion);
      refreshProfile();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid code');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleMfaDisable = async () => {
    if (!mfaDisablePassword) return;
    setMfaLoading(true);
    try {
      await authAPI.mfaDisable({ password: mfaDisablePassword });
      toast.success('Two-factor authentication disabled');
      setMfaEnabled(false);
      setMfaCode('');
      setMfaDisablePassword('');
      setMfaRecoveryCodes([]);
      // mfaEnabled is now false, so authenticateToken no longer requires an assertion --
      // clear the now-pointless one rather than hold onto it.
      clearMfaAssertion();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid code');
    } finally {
      setMfaLoading(false);
    }
  };

  const reportsUsed = usage?.reportsThisMonth ?? userProfile?.reportsThisMonth ?? 0;
  const reportsLimit = usage?.reportsLimit ?? 0;
  const usagePercent =
    reportsLimit > 0 ? Math.round((reportsUsed / reportsLimit) * 100) : 0;

  const filteredTabs = TABS;

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 text-sm mt-1">Manage your account preferences and configuration</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Tabs */}
          <aside className="md:w-48 shrink-0">
            <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible -mx-4 px-4 md:mx-0 md:px-0 pb-1 md:pb-0">
              {filteredTabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 whitespace-nowrap md:w-full ${
                    activeTab === tab.id
                      ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}>
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">Profile Information</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      {[
                        { key: 'displayName', label: 'Display Name', placeholder: 'Your name' },
                        { key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 000-0000' },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="label">{f.label}</label>
                          <input className="input" placeholder={f.placeholder}
                            value={profileForm[f.key]} onChange={e => setProfileForm(p => ({ ...p, [f.key]: e.target.value }))} />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mb-4 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5" /> Company name and address moved to the Organization tab.
                    </p>
                    <button onClick={handleProfileSave} disabled={profileLoading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                      {profileLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      {profileLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Help Tab: replay the interactive app tour, plus where to get answers */}
              {activeTab === 'help' && (
                <motion.div key="help" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="card p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                        <PlayCircle className="w-5 h-5 text-brand-500" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-lg font-semibold text-gray-900">App tour</h2>
                        <p className="text-sm text-gray-600 mt-0.5">
                          A one-minute, step-by-step walkthrough of the dashboard, tailored to your plan and role.
                          {userProfile?.productTour?.completedAt && (
                            <> You finished it on {new Date(userProfile.productTour.completedAt).toLocaleDateString()}.</>
                          )}
                        </p>
                      </div>
                      <button type="button" onClick={startProductTour} className="btn-primary inline-flex items-center justify-center gap-2 shrink-0">
                        <PlayCircle className="w-4 h-4" />
                        Replay app tour
                      </button>
                    </div>
                  </div>
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Get help</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a href="/faqs" className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:bg-gray-50 transition-colors">
                        <BookOpen className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
                        <span>
                          <span className="block text-sm font-semibold text-gray-900">FAQs</span>
                          <span className="block text-xs text-gray-500 mt-0.5">Plans, reports, exports and data security.</span>
                        </span>
                      </a>
                      <a href="/contact" className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:bg-gray-50 transition-colors">
                        <MessageCircle className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
                        <span>
                          <span className="block text-sm font-semibold text-gray-900">Contact support</span>
                          <span className="block text-xs text-gray-500 mt-0.5">Or chat with us from the bubble in the corner (shown when analytics cookies are allowed).</span>
                        </span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Organization Tab (Phase 18) */}
              {activeTab === 'organization' && (
                <motion.div key="organization" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Organization Information</h2>
                    <p className="text-gray-500 text-sm mb-6">
                      Used on your report cover pages and exports. {orgCanEdit ? '' : 'Only Owners, Admins, and Managers can edit this — you can view it here.'}
                    </p>
                    {orgLoading ? (
                      <div className="space-y-3 max-w-lg">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-10 w-full" />)}</div>
                    ) : orgError ? (
                      <div className="text-center py-8">
                        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                        <p className="text-gray-600 text-sm font-medium">We couldn't load organization info</p>
                        <button onClick={fetchOrganization} className="mt-3 btn-secondary text-sm py-2 px-4 inline-flex items-center gap-2">
                          <RefreshCw className="w-4 h-4" /> Retry
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                          {[
                            { key: 'company', label: 'Company Name', placeholder: 'Your company' },
                            { key: 'website', label: 'Website', placeholder: 'https://example.com' },
                            { key: 'industry', label: 'Industry', placeholder: 'e.g. Property & Casualty Insurance' },
                            { key: 'address', label: 'Business Address', placeholder: 'Your address' },
                            { key: 'timezone', label: 'Timezone', placeholder: 'e.g. America/New_York' },
                          ].map(f => (
                            <div key={f.key}>
                              <label className="label">{f.label}</label>
                              <input className="input" placeholder={f.placeholder} disabled={!orgCanEdit}
                                value={orgForm[f.key]} onChange={e => setOrgForm(p => ({ ...p, [f.key]: e.target.value }))} />
                            </div>
                          ))}
                        </div>
                        {orgCanEdit && (
                          <button onClick={handleOrgSave} disabled={orgSaving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                            {orgSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            {orgSaving ? 'Saving...' : 'Save Changes'}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Branding Tab (Phase 18) */}
              {activeTab === 'branding' && (
                <motion.div key="branding" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  {tier === 'enterprise' ? (
                    <div className="card p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-gray-400" /> White-Label Branding
                      </h2>
                      <p className="text-gray-500 text-sm mb-4">
                        Full logo, color, and domain branding is managed in the White-Label Portal, not duplicated here.
                      </p>
                      <button onClick={() => navigate('/white-label')} className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
                        <ExternalLink className="w-4 h-4" /> Manage White-Label Branding
                      </button>
                    </div>
                  ) : (
                    <div className="card p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-1">Export Branding</h2>
                      <p className="text-gray-500 text-sm mb-4">
                        Your Organization tab's Company Name already appears on your exported reports instead of "FlacronAI". Add a custom footer line below for extra detail.
                      </p>
                      {orgLoading ? (
                        <div className="skeleton h-10 w-full max-w-md" />
                      ) : (
                        <div className="max-w-md mb-4">
                          <label className="label">Report Footer Text</label>
                          <input className="input" placeholder="e.g. Licensed Adjuster, State of Texas" disabled={!orgCanEdit}
                            value={orgForm.reportFooter} onChange={e => setOrgForm(p => ({ ...p, reportFooter: e.target.value }))} />
                          <p className="text-xs text-gray-400 mt-1">Company Name is set in the <button type="button" onClick={() => setActiveTab('organization')} className="underline hover:text-gray-600">Organization tab</button>.</p>
                        </div>
                      )}
                      {orgCanEdit && (
                        <button onClick={handleOrgSave} disabled={orgSaving} className="btn-primary flex items-center gap-2 disabled:opacity-50 mb-6">
                          {orgSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                          {orgSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                      )}
                      <div className="rounded-xl border border-dashed border-gray-200 p-4 flex items-start gap-3">
                        <Palette className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-700 font-medium">Want full logo, color, and domain branding?</p>
                          <p className="text-xs text-gray-500 mt-0.5 mb-2">White-Label branding is available on Enterprise plans.</p>
                          <button onClick={() => navigate('/pricing')} className="btn-secondary text-xs py-1.5 px-3">Upgrade to Enterprise</button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Change Password</h2>
                    <p className="text-gray-500 text-sm mb-6">{PASSWORD_REQUIREMENTS_HINT} Must be different from your current password.</p>
                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
                      {[
                        { key: 'currentPassword', label: 'Current Password', show: 'current' },
                        { key: 'newPassword', label: 'New Password', show: 'new' },
                        { key: 'confirmPassword', label: 'Confirm New Password', show: 'confirm' },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="label">{f.label}</label>
                          <div className="relative">
                            <input type={showPw[f.show] ? 'text' : 'password'} className="input pr-10"
                              value={pwForm[f.key]} onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))} />
                            <button type="button" onClick={() => setShowPw(p => ({ ...p, [f.show]: !p[f.show] }))}
                              aria-label={showPw[f.show] ? `Hide ${f.label.toLowerCase()}` : `Show ${f.label.toLowerCase()}`}
                              title={showPw[f.show] ? 'Hide' : 'Show'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                              {showPw[f.show] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      ))}
                      <button type="submit" disabled={pwLoading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                        {pwLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                        {pwLoading ? 'Updating...' : 'Update Password'}
                      </button>
                    </form>
                  </div>

                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Two-Factor Authentication</h2>
                    <p className="text-gray-500 text-sm mb-4">
                      {mfaEnabled
                        ? 'Enabled. An authenticator app code is required each time you sign in.'
                        : 'Add an extra layer of security using an authenticator app (Google Authenticator, Authy, etc.).'}
                    </p>

                    {!mfaEnabled && !mfaSetupData && (
                      <button onClick={handleMfaSetupStart} disabled={mfaLoading} className="btn-primary flex items-center gap-2 text-sm py-2 disabled:opacity-50">
                        <ShieldCheck className="w-4 h-4" /> {mfaLoading ? 'Starting...' : 'Enable Two-Factor Authentication'}
                      </button>
                    )}

                    {mfaSetupData && (
                      <div className="max-w-sm space-y-4">
                        <p className="text-gray-600 text-sm">Scan this QR code with your authenticator app, then enter the 6-digit code it shows.</p>
                        <img src={mfaSetupData.qrCode} alt="Two-factor authentication QR code" className="w-40 h-40 border border-gray-200 rounded-xl" />
                        <div>
                          <label className="label">Can't scan? Enter this key manually:</label>
                          <code className="block bg-gray-100 rounded-lg px-3 py-2 text-xs break-all">{mfaSetupData.secret}</code>
                        </div>
                        <div>
                          <label className="label">Authentication Code</label>
                          <input type="text" inputMode="numeric" maxLength={8} className="input"
                            value={mfaCode} onChange={e => setMfaCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" />
                        </div>
                        <div className="flex gap-3">
                          <button onClick={() => { setMfaSetupData(null); setMfaCode(''); }} className="btn-secondary text-sm py-2 px-4">Cancel</button>
                          <button onClick={handleMfaConfirm} disabled={mfaLoading || mfaCode.length < 6} className="btn-primary text-sm py-2 px-4 disabled:opacity-50">
                            {mfaLoading ? 'Confirming...' : 'Confirm & Enable'}
                          </button>
                        </div>
                      </div>
                    )}

                    {mfaRecoveryCodes.length > 0 && (
                      <div className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-4" role="status">
                        <h3 className="font-semibold text-gray-900">Save your recovery codes now</h3>
                        <p className="mt-1 text-sm text-gray-700">
                          Each code works once if you lose access to your authenticator. They are not shown again.
                        </p>
                        <div className="my-3 grid grid-cols-2 gap-2 font-mono text-sm text-gray-900">
                          {mfaRecoveryCodes.map(code => <code key={code}>{code}</code>)}
                        </div>
                        <button
                          type="button"
                          className="btn-secondary px-4 py-2 text-sm"
                          onClick={async () => {
                            await navigator.clipboard.writeText(mfaRecoveryCodes.join('\n'));
                            toast.success('Recovery codes copied');
                          }}
                        >
                          Copy recovery codes
                        </button>
                      </div>
                    )}

                    {mfaEnabled && (
                      <div className="max-w-sm space-y-3">
                        <label className="label">Enter your account password to disable</label>
                        <input type="password" autoComplete="current-password" className="input"
                          value={mfaDisablePassword} onChange={e => setMfaDisablePassword(e.target.value)} />
                        <button onClick={handleMfaDisable} disabled={mfaLoading || !mfaDisablePassword} className="btn-danger text-sm py-2 px-4 disabled:opacity-50">
                          {mfaLoading ? 'Disabling...' : 'Disable Two-Factor Authentication'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                      <History className="w-4 h-4 text-gray-400" /> Login History
                    </h2>
                    <p className="text-gray-500 text-sm mb-4">Recent sign-in activity on your account, most recent first.</p>
                    {loginHistoryLoading ? (
                      <div className="space-y-2">
                        {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 w-full" />)}
                      </div>
                    ) : loginHistoryError ? (
                      <div className="text-center py-6">
                        <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                        <p className="text-gray-600 text-sm font-medium">We couldn't load your login history</p>
                        <button onClick={() => fetchLoginHistory(1)} className="mt-3 btn-secondary text-sm py-2 px-4 inline-flex items-center gap-2">
                          <RefreshCw className="w-4 h-4" /> Retry
                        </button>
                      </div>
                    ) : !loginHistory?.items?.length ? (
                      <p className="text-gray-500 text-sm py-4">No recorded sign-in activity yet.</p>
                    ) : (
                      <>
                        <div className="space-y-2">
                          {loginHistory.items.map((entry) => {
                            const isFailed = entry.action === 'login_failed';
                            const isNewDevice = entry.action === 'suspicious_login_new_device';
                            return (
                              <div key={entry.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-100 border border-gray-200">
                                <div className="flex items-center gap-3 min-w-0">
                                  <Monitor className={`w-4 h-4 shrink-0 ${isFailed ? 'text-red-500' : isNewDevice ? 'text-amber-500' : 'text-green-500'}`} />
                                  <div className="min-w-0">
                                    <p className="text-gray-900 text-sm font-medium">
                                      {isFailed ? 'Failed sign-in attempt' : isNewDevice ? 'New device detected' : entry.action === 'logout' ? 'Signed out' : 'Signed in'}
                                    </p>
                                    <p className="text-gray-500 text-xs flex items-center gap-1">
                                      {entry.ip && <><MapPin className="w-3 h-3" /> {entry.ip}</>}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-gray-500 text-xs shrink-0">{new Date(entry.timestamp).toLocaleString()}</span>
                              </div>
                            );
                          })}
                        </div>
                        {loginHistory.totalPages > 1 && (
                          <div className="flex items-center justify-between mt-4 text-sm">
                            <button onClick={() => fetchLoginHistory(loginHistoryPage - 1)} disabled={loginHistoryPage <= 1}
                              className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-50">Previous</button>
                            <span className="text-gray-500 text-xs">Page {loginHistory.page} of {loginHistory.totalPages}</span>
                            <button onClick={() => fetchLoginHistory(loginHistoryPage + 1)} disabled={loginHistoryPage >= loginHistory.totalPages}
                              className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-50">Next</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Forgot Your Password?</h2>
                    <p className="text-gray-500 text-sm mb-4">
                      We'll send a password reset link to <span className="font-medium text-gray-700">{auth.currentUser?.email}</span>.
                    </p>
                    <button
                      onClick={handleSendResetEmail}
                      disabled={resetEmailLoading}
                      className="btn-secondary flex items-center gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resetEmailLoading
                        ? <RefreshCw className="w-4 h-4 animate-spin" />
                        : <Mail className="w-4 h-4" />}
                      {resetEmailLoading ? 'Sending...' : 'Send Reset Email'}
                    </button>
                  </div>

                  <div className="card p-6 border-red-500/30">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Danger Zone</h2>
                    <p className="text-gray-500 text-sm mb-4">Permanently delete your account, reports, photos, exports, and API keys. This cannot be undone.</p>
                    <button onClick={() => setShowDeleteModal(true)} className="btn-danger flex items-center gap-2 text-sm py-2">
                      <Trash2 className="w-4 h-4" /> Delete Account
                    </button>
                  </div>
                </motion.div>
              )}

              {/* API Keys Tab */}
              {activeTab === 'api-keys' && (
                <motion.div key="api-keys" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  {!apiAllowed ? (
                    <div className="card p-10 text-center">
                      <Key className="w-10 h-10 text-gray-600 mx-auto mb-4" />
                      <h3 className="text-gray-900 font-semibold mb-2">API Access Requires the Professional Plan</h3>
                      <p className="text-gray-600 text-sm mb-4">Upgrade to Professional, Agency or Enterprise to create API keys.</p>
                      <button onClick={() => navigate('/pricing')} className="btn-primary text-sm py-2 px-6">View Plans</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="card p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Create API Key</h2>
                        <fieldset className="mb-4">
                          <legend className="text-sm font-medium text-gray-900 mb-2">Permissions</legend>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {API_KEY_SCOPES.map(scope => (
                              <label key={scope.id} className="flex gap-2 rounded-lg border border-gray-200 p-3 cursor-pointer hover:border-brand-300">
                                <input type="checkbox" className="mt-0.5 accent-brand-500" checked={newKeyScopes.includes(scope.id)}
                                  onChange={() => setNewKeyScopes(current => current.includes(scope.id) ? current.filter(item => item !== scope.id) : [...current, scope.id])} />
                                <span><span className="block text-sm font-medium text-gray-900">{scope.label}</span><span className="block text-xs text-gray-500 mt-0.5">{scope.description}</span></span>
                              </label>
                            ))}
                          </div>
                          <p className="mt-2 text-xs text-gray-500">Use the minimum permissions this integration needs. Permissions cannot be changed after creation.</p>
                        </fieldset>
                        <div className="flex gap-3">
                          <input className="input flex-1" placeholder="Key name (e.g. Production App)"
                            value={newKeyName} onChange={e => setNewKeyName(e.target.value)} />
                          <button onClick={handleCreateKey} disabled={creatingKey} className="btn-primary flex items-center gap-2 whitespace-nowrap disabled:opacity-50">
                            <Plus className="w-4 h-4" /> {creatingKey ? 'Creating...' : 'Create Key'}
                          </button>
                        </div>
                      </div>
                      <div className="card p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Active API Keys</h2>
                        {keysLoading ? (
                          <div className="space-y-3">
                            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-14 w-full" />)}
                          </div>
                        ) : keysError ? (
                          <div className="text-center py-8">
                            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                            <p className="text-gray-600 text-sm font-medium">We couldn't load your API keys</p>
                            <button onClick={fetchApiKeys} className="mt-3 btn-secondary text-sm py-2 px-4 inline-flex items-center gap-2">
                              <RefreshCw className="w-4 h-4" /> Retry
                            </button>
                          </div>
                        ) : apiKeys.length === 0 ? (
                          <div className="text-center py-8">
                            <Key className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                            <p className="text-gray-600 text-sm">No API keys yet. Create one above.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {apiKeys.map(key => (
                              <div key={key._id || key.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-100 border border-gray-200">
                                <div>
                                  <p className="text-gray-900 text-sm font-medium">{key.name}</p>
                                  <div className="flex gap-3 mt-1">
                                    <span className="text-gray-500 text-xs">Created {new Date(key.createdAt).toLocaleDateString()}</span>
                                    {key.lastUsedAt && <span className="text-gray-500 text-xs">Last used {new Date(key.lastUsedAt).toLocaleDateString()}</span>}
                                    {key.usageCount !== undefined && <span className="text-gray-500 text-xs">{key.usageCount} calls</span>}
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {(key.scopes || []).map(scope => <span key={scope} className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700">{formatApiScope(scope)}</span>)}
                                  </div>
                                </div>
                                <button onClick={() => handleRevokeKey(key._id || key.id)} className="p-2 hover:bg-red-500/10 rounded-lg transition-colors" title="Revoke">
                                  <Trash2 className="w-4 h-4 text-red-400" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <motion.div key="notifications" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">Email Notifications</h2>
                    <div className="space-y-4">
                      {[
                        { key: 'reportCompleted', label: 'Report Completed', desc: 'Receive an email when your report finishes generating' },
                        { key: 'analysisCompleted', label: 'Analysis Completed', desc: 'Receive an email when photo analysis finishes' },
                        { key: 'reviewRequested', label: 'Review Requested', desc: 'Receive an email when a teammate requests your review', comingSoon: true },
                        { key: 'reportApproved', label: 'Report Approved', desc: 'Receive an email when a report is approved and finalized' },
                        { key: 'reportShared', label: 'Report Shared', desc: 'Receive an email when a share link is created for your report' },
                        { key: 'billing', label: 'Billing', desc: 'Receive an email about payment issues on your subscription' },
                      ].map(n => (
                        <div key={n.key} className="flex items-center justify-between p-4 rounded-xl bg-gray-100 border border-gray-200">
                          <div>
                            <p className="text-gray-900 text-sm font-medium flex items-center gap-2">
                              {n.label}
                              {n.comingSoon && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">No trigger yet</span>}
                            </p>
                            <p className="text-gray-500 text-xs mt-0.5">{n.desc}</p>
                          </div>
                          <button onClick={() => setNotifications(p => ({ ...p, [n.key]: !p[n.key] }))}
                            className={`relative w-10 h-5 rounded-full transition-colors ${notifications[n.key] ? 'bg-brand-500' : 'bg-gray-200'}`}>
                            <div className={`absolute top-0.5 w-4 h-4 bg-bg rounded-full transition-transform ${notifications[n.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-4 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" /> "Review Requested" is saved here for when supervisor review-requests ship — no such feature exists yet, so this preference has nothing to gate today.
                    </p>
                    <button onClick={handleNotifSave} disabled={notifSaving} className="btn-primary mt-4 flex items-center gap-2 disabled:opacity-50">
                      {notifSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      {notifSaving ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Data Tab (Phase 18) */}
              {activeTab === 'data' && (
                <motion.div key="data" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                      <Download className="w-4 h-4 text-gray-400" /> Export Your Data
                    </h2>
                    <p className="text-gray-500 text-sm mb-4">
                      Download a JSON file containing your profile, reports (including full content and photo/document references), templates, CRM records, and API key/webhook metadata. Actual photo and export files stay available for download from My Reports — this export references them by name, not by re-including the files themselves.
                    </p>
                    <button onClick={handleExportData} disabled={exportLoading} className="btn-primary flex items-center gap-2 text-sm py-2 disabled:opacity-50">
                      {exportLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      {exportLoading ? 'Preparing export...' : 'Export My Data'}
                    </button>
                  </div>

                  <div className="card p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                      <Database className="w-4 h-4 text-gray-400" /> Data Retention
                    </h2>
                    <p className="text-gray-500 text-sm">
                      Reports, photos, and documents are retained for as long as your account exists, or until you delete them yourself (individually, or in bulk below). There is currently no automatic expiry — nothing you generate is silently deleted on a timer.
                    </p>
                  </div>

                  <div className="card p-6 border-red-500/30">
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">Delete Archived Reports</h2>
                    <p className="text-gray-500 text-sm mb-4">
                      Permanently delete every report you've already archived, along with its photos and documents. This is separate from deleting your whole account — draft and finalized reports are never touched.
                    </p>
                    <button onClick={() => setShowDeleteArchivedModal(true)} className="btn-danger flex items-center gap-2 text-sm py-2">
                      <Trash2 className="w-4 h-4" /> Delete All Archived Reports
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Billing Tab */}
              {activeTab === 'billing' && (
                <motion.div key="billing" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="space-y-4">
                    <div className="card p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Plan</h2>
                      {billingLoading ? (
                        <div className="space-y-3"><div className="skeleton h-8 w-32" /><div className="skeleton h-4 w-full" /></div>
                      ) : billingError ? (
                        <div className="text-center py-6">
                          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                          <p className="text-gray-600 text-sm font-medium">We couldn't load your plan details</p>
                          <button onClick={fetchBilling} className="mt-3 btn-secondary text-sm py-2 px-4 inline-flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" /> Retry
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-gray-900 font-semibold capitalize text-xl">{tier} Plan</p>
                              <p className="text-gray-600 text-sm mt-1">
                                {subscription?.cancelAtPeriodEnd || subscription?.status === 'cancelling'
                                  ? `Cancellation scheduled · Access ends ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`
                                  : subscription?.status === 'active' && subscription.currentPeriodEnd
                                  ? `Active · Renews ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`
                                  : subscription?.status
                                    ? `Status: ${subscription.status.replaceAll('_', ' ')}`
                                    : tier === 'starter'
                                      ? 'Free plan · No recurring billing'
                                      : 'Plan access managed by your account'}
                              </p>
                            </div>
                            <button onClick={() => navigate('/pricing')} className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
                              <ExternalLink className="w-4 h-4" /> Change Plan
                            </button>
                          </div>
                          <div className="mb-2">
                            <div className="flex justify-between text-xs text-gray-600 mb-1.5">
                              <span>Monthly Reports Used</span>
                              <span>
                                {reportsUsed} / {reportsLimit === -1 ? 'Unlimited' : reportsLimit}
                              </span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full transition-all ${usagePercent > 80 ? 'bg-red-500' : 'bg-brand-500'}`}
                                style={{ width: `${Math.min(usagePercent, 100)}%` }} />
                            </div>
                          </div>
                          {tier !== 'starter' && subscription?.status === 'active' && !subscription.cancelAtPeriodEnd && (
                            <button onClick={() => setShowCancelModal(true)} className="btn-danger text-sm py-2 mt-4 flex items-center gap-2">
                              <X className="w-4 h-4" /> Cancel Subscription
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    <div className="card p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice History</h2>
                      {billingLoading ? (
                        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-10 w-full" />)}</div>
                      ) : billingError ? (
                        <div className="text-center py-8">
                          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                          <p className="text-gray-600 text-sm font-medium">We couldn't load your billing history</p>
                          <button onClick={fetchBilling} className="mt-3 btn-secondary text-sm py-2 px-4 inline-flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" /> Retry
                          </button>
                        </div>
                      ) : invoices.length === 0 ? (
                        <div className="text-center py-8">
                          <CreditCard className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                          <p className="text-gray-600 text-sm">No invoices yet.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b border-gray-200">
                                {['Date', 'Plan', 'Amount', 'Status', 'Download'].map(h => (
                                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {invoices.map(inv => (
                                <tr key={inv.id} className="border-b border-gray-200">
                                  <td className="px-3 py-3 text-sm text-gray-700">{new Date(inv.date).toLocaleDateString()}</td>
                                  <td className="px-3 py-3 text-sm text-gray-600 max-w-[180px] truncate" title={inv.description}>{inv.description || 'Subscription'}</td>
                                  <td className="px-3 py-3 text-sm text-gray-900 font-medium">${inv.amount.toFixed(2)}</td>
                                  <td className="px-3 py-3">
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${inv.status === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                      {formatStatus(inv.status)}
                                    </span>
                                  </td>
                                  <td className="px-3 py-3">
                                    {inv.pdf && (
                                      <a href={inv.pdf} target="_blank" rel="noreferrer" className="p-1.5 hover:bg-gray-100 rounded-lg inline-flex" title="Download PDF">
                                        <Download className="w-4 h-4 text-gray-600" />
                                      </a>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {createdKey && <KeyModal apiKey={createdKey} onClose={() => setCreatedKey(null)} />}
        {showCancelModal && (
          <CancelModal
            onConfirm={handleCancelSubscription}
            onClose={() => setShowCancelModal(false)}
            loading={cancelLoading}
          />
        )}
        {showDeleteModal && (
          <DeleteAccountModal
            method={getDeletionMethod(auth.currentUser)}
            onConfirm={handleDeleteAccount}
            onClose={() => setShowDeleteModal(false)}
            loading={deleteLoading}
          />
        )}
        {revokeKeyId && (
          <ConfirmDialog
            title="Revoke API key?"
            message="Any application using this key will immediately lose access. This cannot be undone."
            confirmLabel="Revoke"
            loading={revokeKeyLoading}
            onConfirm={confirmRevokeKey}
            onClose={() => setRevokeKeyId(null)}
          />
        )}
        {showDeleteArchivedModal && (
          <ConfirmDialog
            title="Delete all archived reports?"
            message="This permanently deletes every report you've archived, along with its photos and documents. Draft and finalized reports are never affected. This cannot be undone."
            confirmLabel="Delete Archived Reports"
            loading={deleteArchivedLoading}
            onConfirm={handleDeleteAllArchived}
            onClose={() => setShowDeleteArchivedModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
