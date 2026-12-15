import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useStore } from '../../context/StoreContext';

export function AdminLoginPage() {
  const { navigateTo } = useStore();
  const { isAuthenticated, setSession } = useAdminAuth();

  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigateTo('admin');
      return;
    }

    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data) => {
        setNeedsInitialSetup(Boolean(data.needsInitialSetup));
        setEnvManaged(Boolean(data.envManaged));
      })
      .catch(() => {
        setError('Unable to check admin authentication status.');
      })
      .finally(() => setIsLoadingStatus(false));
  }, [isAuthenticated, navigateTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter your admin username and password.');
      return;
    }

    if (needsInitialSetup) {
      if (password.length < 6) {
        setError('Admin password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password confirmation does not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = needsInitialSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      setSession(data.token, data.admin);
      navigateTo('admin');
    } catch {
      setError('Server connection error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Infinity Eyewear Storefront</span>
        </button>

        <div className="rounded-2xl border border-slate-800 bg-white p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-3 border-b border-black/8 pb-5">
            <BrandLogo className="h-9 sm:h-10 w-auto" priority />
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">
                {needsInitialSetup ? 'Owner First-Time Setup' : 'Protected Admin Portal'}
              </p>
              <h1 className="font-display text-2xl font-bold text-[#111111] mt-0.5">
                {needsInitialSetup ? 'Create Admin Username & Password' : 'Owner & Admin Sign In'}
              </h1>
              <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                {needsInitialSetup
                  ? 'Choose your store owner username and password below to activate your Infinity Eyewear Admin Dashboard.'
                  : envManaged
                    ? 'Sign in with your configured ADMIN_USERNAME and ADMIN_PASSCODE environment secrets.'
                    : 'Sign in with your owner administrator credentials to manage banners, spectacle frames, orders, and store settings.'}
              </p>
            </div>
          </div>

          {isLoadingStatus ? (
            <div className="py-8 text-center text-sm text-[#52525B]">
              Checking security status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold text-[#111111] mb-1.5"
                >
                  Admin Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#111111] mb-1.5"
                >
                  {needsInitialSetup ? 'Create Admin Password' : 'Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                />
              </div>

              {needsInitialSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-[#111111] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-[#DC2626]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors cursor-pointer min-h-[46px]"
              >
                {needsInitialSetup ? (
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? 'Verifying...'
                    : needsInitialSetup
                      ? 'Create Admin Account & Enter Dashboard'
                      : 'Sign In to Dashboard'}
                </span>
              </button>
            </form>
          )}

          <div className="space-y-2 border-t border-black/8 pt-4">
            <div className="flex items-center gap-2 text-xs text-[#52525B]">
              <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>Protected by server-side scrypt hashing & signed session tokens.</span>
            </div>
            {!envManaged && (
              <p className="text-[11px] text-[#71717A] leading-relaxed">
                Owner tip: You can also manage or override admin access anytime by setting{' '}
                <span className="font-mono text-[#111111]">ADMIN_USERNAME</span> and{' '}
                <span className="font-mono text-[#111111]">ADMIN_PASSCODE</span> in Settings → Secrets.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
