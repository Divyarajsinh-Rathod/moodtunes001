import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MoodTunesLogo from '../components/MoodTunesLogo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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
      await register(name.trim(), email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center py-8">
      <div className="rounded-2xl border border-white/10 bg-[#181818] p-6 shadow-2xl sm:p-8">
        <div className="text-center">
          <div className="flex justify-center">
            <MoodTunesLogo size="lg" showWordmark={false} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">Create your account</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Start building mood-driven smart playlists in seconds.
          </p>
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
            <label htmlFor="reg-name" className="block text-sm font-medium text-neutral-200">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.name && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-neutral-200">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-neutral-200">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.password && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-neutral-200">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat your password"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-[#1DB954] focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50"
            />
            {errors.confirmPassword && (
              <p role="alert" className="mt-1 text-xs text-red-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1DB954] py-3 text-sm font-bold text-black hover:bg-[#1ED760] disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-white"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1DB954] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
