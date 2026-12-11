import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090B] px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#D4AF37]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 w-[420px] h-[420px] rounded-full bg-[#D4AF37]/[0.06] blur-[110px]" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <img src="/logo-wide.png" alt="Ok Exchange logo" className="w-48 sm:w-56 h-auto object-contain mx-auto drop-shadow-[0_0_20px_rgba(212,175,55,0.3)]" />
          </Link>
          <p className="text-[#837E71] text-sm mt-3">Secure cryptocurrency trading platform</p>
        </div>

        <div className="relative bg-[#0E0F12]/95 backdrop-blur rounded-2xl shadow-2xl border border-[#D4AF37]/15 p-8 overflow-hidden">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-px gold-hairline" />
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#8A7B48] mb-5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure Sign In
          </div>
          <h2 className="text-xl font-semibold text-[#F4EFE3] mb-6 text-center font-heading">Welcome back</h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[#BDB7A8] text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#121316] border border-[#D4AF37]/15 rounded-xl text-[#F4EFE3] placeholder-[#6F6B60] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 focus:border-[#D4AF37]/60 transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-[#BDB7A8] text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#121316] border border-[#D4AF37]/15 rounded-xl text-[#F4EFE3] placeholder-[#6F6B60] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 focus:border-[#D4AF37]/60 transition-colors"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] text-[#171204] font-extrabold rounded-xl shadow-[0_16px_40px_-16px_rgba(212,175,55,0.8)] hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#9C978A] text-sm">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-[#E6C766] hover:text-[#F6DA80] font-semibold transition-colors">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#67635A] mt-6">
          © {new Date().getFullYear()} Ok Exchange · Obsidian &amp; Gold
        </p>
      </div>
    </div>
  );
}
