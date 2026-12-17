import {
  AlertCircle,
  Compass,
  GraduationCap,
  HeartPulse,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../firebase';
import { getFriendlyAuthError } from './AuthModals';

export function AuthLoadingScreen() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-navy-950 via-navy-900 to-meadow-800 text-white flex flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-meadow-600 text-white ring-2 ring-white/20 shadow-xl">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-4 text-xl font-bold tracking-tight">Vishnu Campus Navigator</h1>
      <p className="mt-1 text-xs font-medium text-meadow-100/85">
        Green Meadows · Vishnupur, Bhimavaram
      </p>
      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/15">
        <Loader2 className="h-4 w-4 animate-spin text-meadow-400" />
        <span>Verifying session...</span>
      </div>
    </div>
  );
}

export default function AuthGate({ onAuthSuccess, onOpenSos }) {
  const [accountType, setAccountType] = useState('member'); // 'member' | 'manager'
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isManager = accountType === 'manager';
  const effectiveMode = isManager ? 'signin' : mode;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const credential =
        effectiveMode === 'signup'
          ? await createUserWithEmailAndPassword(auth, cleanEmail, password)
          : await signInWithEmailAndPassword(auth, cleanEmail, password);

      onAuthSuccess(credential.user, isManager ? 'manager' : 'student');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F4F8F5] text-navy-900 flex flex-col">
      {/* Compact Navy + Green Meadows Top Bar */}
      <header className="bg-navy-900 text-white shadow-md">
        <div className="h-1 w-full bg-gradient-to-r from-meadow-500 via-meadow-600 to-navy-700" />
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-meadow-600 text-white ring-1 ring-white/15">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">
                Vishnu Navigator
              </h1>
              <p className="truncate text-[10px] font-medium text-navy-100/80 sm:text-[11px]">
                Vishnupur · Bhimavaram
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSos}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-rose-400/50 transition hover:bg-rose-500 cursor-pointer"
          >
            <HeartPulse className="h-4 w-4" />
            <span>SOS / Medical</span>
          </button>
        </div>
      </header>

      {/* Full-Screen Centered Sign-In Gate */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
        <div className="rounded-3xl border border-meadow-600/20 bg-white p-5 shadow-xl shadow-navy-950/5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs ${
                isManager ? 'bg-navy-900' : 'bg-meadow-600'
              }`}
            >
              {isManager ? (
                <ShieldCheck className="h-5 w-5 text-meadow-400" />
              ) : (
                <UserCheck className="h-5 w-5" />
              )}
            </span>
            <div>
              <span className="inline-flex rounded-full bg-meadow-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-meadow-700 ring-1 ring-meadow-600/15">
                Campus Access Required
              </span>
              <h2 className="mt-0.5 text-lg font-extrabold text-navy-900">
                {isManager
                  ? 'Campus Manager Sign In'
                  : effectiveMode === 'signup'
                  ? 'Create Navigator Account'
                  : 'Sign In to Vishnu Navigator'}
              </h2>
            </div>
          </div>

          <p className="mt-2 text-xs font-medium text-slate-600">
            Sign in to access the Green Meadows campus map, task checklists, and building directions.
          </p>

          {/* Account Type Switcher: Student/Parent vs Campus Manager */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-navy-50 p-1">
            <button
              type="button"
              onClick={() => {
                setAccountType('member');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                !isManager
                  ? 'bg-meadow-600 text-white shadow-xs'
                  : 'text-navy-800 hover:bg-white/70'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Student / Parent</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountType('manager');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                isManager
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'text-navy-800 hover:bg-white/70'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Campus Manager</span>
            </button>
          </div>

          {/* Sign In / Sign Up Tabs for Students & Parents */}
          {!isManager && (
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-navy-900 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-navy-900 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
            <div>
              <label
                htmlFor="gate-email"
                className="mb-1 block text-xs font-bold text-navy-800"
              >
                {isManager ? 'Manager Email' : 'Email Address'}
              </label>
              <input
                id="gate-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder={
                  isManager ? 'manager@vishnu.edu.in' : 'e.g. 24pa1a0501@vishnu.edu.in'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-meadow-500/25"
              />
            </div>

            <div>
              <label
                htmlFor="gate-password"
                className="mb-1 block text-xs font-bold text-navy-800"
              >
                Password
              </label>
              <input
                id="gate-password"
                type="password"
                autoComplete={effectiveMode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-meadow-500/25"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-sm transition disabled:opacity-60 cursor-pointer ${
                isManager
                  ? 'bg-navy-900 hover:bg-navy-800'
                  : 'bg-meadow-600 hover:bg-meadow-700'
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {isSubmitting
                  ? effectiveMode === 'signup'
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : isManager
                  ? 'Sign In as Manager'
                  : effectiveMode === 'signup'
                  ? 'Create Account & Enter'
                  : 'Sign In & Enter Campus'}
              </span>
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-3 text-center text-[11px] font-medium text-slate-500">
        Vishnu Campus Navigator · Green Meadows, Vishnupur, Bhimavaram
      </footer>
    </div>
  );
}
