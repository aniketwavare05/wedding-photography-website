import { Aperture, ArrowLeft, Lock } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';

export function AdminLoginPage() {
  const { admin, login } = useAuth();
  const { notify } = useSite();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@widelensbyamol.com');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (admin) navigate('/admin', { replace: true });
  }, [admin, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      notify('Welcome back to WIDELENSBY AMOL Studio Admin.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#171514] text-[#F8F5F0] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#F8F5F0] text-[#171514] rounded-3xl p-8 sm:p-10 shadow-luxury border border-[#B89B72]/40">
        <div className="text-center space-y-2 mb-8">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#171514] text-[#B89B72] flex items-center justify-center">
            <Aperture className="w-6 h-6" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#B89B72] font-semibold">
            Studio Management Portal
          </p>
          <h1 className="font-serif text-3xl">WIDELENSBY AMOL</h1>
          <p className="text-xs text-[#6E6259]">Sign in to manage galleries, bookings, packages &amp; reviews</p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#B89B72] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{submitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#D8C8BC] text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#6E6259] hover:text-[#171514]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
