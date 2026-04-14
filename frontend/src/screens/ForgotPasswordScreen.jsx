import { useState } from 'react';
import { ArrowLeft, Mail, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email'); return; }
    setError('');
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col px-6 py-12">
      <button onClick={() => navigate('/login')} className="flex items-center gap-2 text-white/30 hover:text-white transition-colors mb-8 pt-4">
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm">Back to sign in</span>
      </button>

      <div className="flex items-center justify-center gap-2 mb-12">
        <div className="w-8 h-8 bg-[#c8f53c] rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(200,245,60,0.3)]">
          <Leaf className="w-4 h-4 text-black" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-semibold text-white">FreshTrack</span>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Reset password</h1>
        <p className="text-sm text-white/40">Enter your email and we&apos;ll send you a reset link</p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          {error && (
            <div className="mb-4 px-4 py-3 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-xl backdrop-blur-sm">
              <p className="text-sm text-[#ef4444]">{error}</p>
            </div>
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-[14px] text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all duration-200 mb-6"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#c8f53c] hover:bg-[#b8e030] disabled:opacity-50 text-black font-black text-base rounded-[14px] transition-all duration-200 shadow-[0_4px_20px_rgba(200,245,60,0.35)] flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : 'Send reset link'}
          </button>
        </form>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-white/5 backdrop-blur-md border border-white/15 rounded-full flex items-center justify-center mb-6">
            <Mail className="w-8 h-8 text-[#c8f53c]" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Check your email</h2>
          <p className="text-sm text-white/40 max-w-[280px]">
            We&apos;ve sent a password reset link to <span className="text-white">{email}</span>
          </p>
        </div>
      )}

      <div className="mt-auto pt-6 text-center">
        <button onClick={() => navigate('/login')} className="text-sm text-white/30 hover:text-white font-medium transition-colors">
          Back to sign in
        </button>
      </div>
    </div>
  );
}
