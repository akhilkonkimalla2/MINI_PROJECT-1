import {
  AlertCircle,
  Bookmark,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../firebase';

export function getFriendlyAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the campus administrator.';
    case 'auth/user-not-found':
      return 'No account found with this email. Switch to Sign Up to create a student account.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please double-check and try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please wait a few moments before trying again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase. Check your connection and try again.';
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
    case 'auth/operation-not-allowed':
      return 'Firebase Authentication is not configured yet. Add your Firebase keys in .env and enable Email/Password sign-in.';
    default:
      return error?.message
        ? 'Sign-in failed. Please verify your email, password, and Firebase configuration.'
        : 'Authentication failed. Please try again.';
  }
}

export function StudentSignInModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid student email address.');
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
        mode === 'signup'
          ? await createUserWithEmailAndPassword(auth, cleanEmail, password)
          : await signInWithEmailAndPassword(auth, cleanEmail, password);

      onAuthSuccess(credential.user);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-signin-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-meadow-100 text-meadow-700">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 id="student-signin-title" className="text-base font-bold text-navy-900">
                {mode === 'signup' ? 'Create Student Account' : 'Fresher / Student Sign In'}
              </h2>
              <p className="text-xs text-slate-500">
                Save favorite campus locations · Parents browse free as guests
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sign In / Sign Up Mode Switcher */}
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-navy-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'signin'
                ? 'bg-meadow-600 text-white shadow-xs'
                : 'text-navy-800 hover:bg-white/70'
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
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'signup'
                ? 'bg-meadow-600 text-white shadow-xs'
                : 'text-navy-800 hover:bg-white/70'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div>
            <label
              htmlFor="student-email"
              className="mb-1 block text-xs font-bold text-navy-800"
            >
              Student Email
            </label>
            <input
              id="student-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="e.g. 24pa1a0501@vishnu.edu.in"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-meadow-500/25"
            />
          </div>

          <div>
            <label
              htmlFor="student-password"
              className="mb-1 block text-xs font-bold text-navy-800"
            >
              Password
            </label>
            <input
              id="student-password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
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

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <Bookmark className="h-3.5 w-3.5 shrink-0 text-meadow-600" />
            <span>Authenticated via Firebase Auth to save your favorite spots.</span>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Continue as Guest
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-meadow-600 py-2.5 text-xs font-bold text-white hover:bg-meadow-700 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {isSubmitting
                  ? mode === 'signup'
                    ? 'Creating...'
                    : 'Signing In...'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Sign In'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ManagerLoginModal({ isOpen, onClose, onManagerLogin }) {
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid Campus Manager email address.');
      return;
    }
    if (!passcode) {
      setError('Please enter your Manager password.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, passcode);
      onManagerLogin(credential.user);
      setEmail('');
      setPasscode('');
      onClose();
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-login-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
              <ShieldCheck className="h-5 w-5 text-meadow-400" />
            </span>
            <div>
              <h2 id="manager-login-title" className="text-base font-bold text-navy-900">
                Campus Manager Login
              </h2>
              <p className="text-xs text-slate-500">
                Sign in with Firebase Email &amp; Password to unlock Admin Panel
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manager login"
            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div>
            <label
              htmlFor="manager-email"
              className="mb-1 block text-xs font-bold text-navy-800"
            >
              Manager Email
            </label>
            <input
              id="manager-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="manager@vishnu.edu.in"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-700/20"
            />
          </div>

          <div>
            <label
              htmlFor="manager-password"
              className="mb-1 block text-xs font-bold text-navy-800"
            >
              Password
            </label>
            <input
              id="manager-password"
              type="password"
              autoComplete="current-password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError('');
              }}
              placeholder="Enter manager password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-700/20"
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

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy-900 py-2.5 text-xs font-bold text-white hover:bg-meadow-600 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>{isSubmitting ? 'Signing In...' : 'Unlock Admin Panel'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
