import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError('');
    try {
      const response = await authApi.login({ email, password });
      // Map response to User type
      setUser({
        id: response.user?.id || '1',
        email: response.user?.email || email,
        name: response.user?.name || email.split('@')[0],
        roles: response.user?.roles || [],
        status: 'active',
        createdAt: response.user?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      });
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-2)] px-4">
      <div className="w-full max-w-sm">
        {/* Brand — compact, no gradient */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <span className="text-white text-sm font-bold">A</span>
            </div>
            <span className="text-lg font-semibold text-[var(--text-0)]">AirGapped</span>
          </div>
          <p className="text-sm text-[var(--text-2)]">Private AI infrastructure for financial services.</p>
        </div>

        {/* Form — flat surface, no floating card */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-sm status-negative bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--text-1)] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@airgapped.local"
              className="w-full h-9 px-3 text-sm bg-[var(--bg-0)] border border-[var(--border-0)] rounded-md focus:outline-none focus:border-primary transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-1)] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-9 px-3 text-sm bg-[var(--bg-0)] border border-[var(--border-0)] rounded-md focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-9 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-md disabled:opacity-50 transition-colors duration-80"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <div className="text-center">
            <a href="#" className="text-xs text-primary hover:text-primary-hover transition-colors">
              Forgot password?
            </a>
          </div>
        </form>

        {/* Compliance badges — tiny, data-like, not marketing */}
        <div className="mt-8 flex items-center justify-center gap-4 text-2xs text-[var(--text-3)]">
          <span>SOC 2</span>
          <span className="w-1 h-1 rounded-full bg-[var(--text-3)]" />
          <span>PIPEDA</span>
          <span className="w-1 h-1 rounded-full bg-[var(--text-3)]" />
          <span>ISO 27001</span>
        </div>
      </div>
    </div>
  );
}