import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MoodTunesLogo from '../components/MoodTunesLogo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@moodtunes.com');
    setPassword('Demo@123');
    setErrors({});
    setServerError('');
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center py-8">
      <div className="rounded-2xl border border-white/10 bg-[#181818] p-6 shadow-2xl sm:p-8">
        <div className="text-center">
          <div className="flex justify-center">
            <MoodTunesLogo size="lg" showWordmark={false} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">Log in to MoodTunes</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Save mood playlists, drag-reorder songs, and view analytics.
          </p>
        </div>

        {/* Demo Account Callout */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#1DB954]/30 bg-[#1DB954]/10 p-3 text-xs">
          <div>
            <p className="font-bold text-[#1DB954]">Demo Account Ready</p>
            <p className="text-neutral-300">demo@moodtunes.com / Demo@123</p>
          </div>
          <button
            type="button"
            onClick={fillDemo}
            className="shrink-0 rounded-full bg-[#1DB954] px-3 py-1.5 font-bold text-black hover:bg-[#1ED760] focus:outline-none focus:ring-2 focus:ring-white"
          >
            Fill Demo
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs font-medium text-red-200"
            >
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-neutral-200">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@moodtunes.com"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-neutral-200">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.password && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1DB954] py-3 text-sm font-bold text-black hover:bg-[#1ED760] disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-white"
          >
            {submitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-400">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#1DB954] hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
