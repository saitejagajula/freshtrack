import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FT, Icon, Logo } from '../ds.jsx';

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

  if (sent) {
    return (
      <div style={{ minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 20, background: `${FT.fresh}14`, border: `1px solid ${FT.fresh}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          {Icon.mail(FT.fresh, 1.7)}
        </div>
        <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>Check your email</div>
        <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, maxWidth: 280, lineHeight: 1.5, marginBottom: 28 }}>
          We sent a reset link to <strong style={{ color: FT.primaryInk }}>{email}</strong>.
        </div>
        <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: FT.sans, fontSize: 14, color: FT.ink70, fontWeight: 500 }}>
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column' }}>

      {/* top bar */}
      <div style={{ padding: '62px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/login')} style={{ width: 40, height: 40, borderRadius: 12, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.back(FT.primaryInk)}
        </button>
        <Logo size={40} />
      </div>

      {/* content */}
      <div style={{ padding: '40px 24px 0' }}>
        <div style={{ fontFamily: FT.display, fontSize: 36, lineHeight: 1, letterSpacing: -1, color: FT.primaryInk, fontWeight: 400 }}>
          Reset your <span style={{ fontStyle: 'italic', fontWeight: 300 }}>password</span>
        </div>
        <div style={{ marginTop: 10, fontFamily: FT.sans, fontSize: 14, color: FT.ink70, lineHeight: 1.5 }}>
          Enter your email and we'll send you a reset link.
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '28px 24px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {error && (
          <div style={{ padding: '12px 14px', borderRadius: 12, background: `${FT.tomato}14`, border: `1px solid ${FT.tomato}30`, fontFamily: FT.sans, fontSize: 13, color: FT.tomato }}>
            {error}
          </div>
        )}

        <div style={{ height: 54, borderRadius: 14, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px' }}>
          {Icon.mail(FT.ink50)}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: FT.sans, fontSize: 15, color: FT.ink }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ height: 58, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FT.sans, fontSize: 16, fontWeight: 600, boxShadow: '0 10px 24px rgba(10,31,23,0.22)', cursor: 'pointer', opacity: loading ? 0.7 : 1, marginTop: 4 }}
        >
          {loading
            ? <div style={{ width: 20, height: 20, border: `2px solid ${FT.lime}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            : 'Send reset link'
          }
        </button>
      </form>

      <div style={{ flex: 1 }} />
      <div style={{ paddingBottom: 42, textAlign: 'center', fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>
        Remember your password?{' '}
        <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: FT.primaryInk, fontWeight: 600, borderBottom: `1.5px solid ${FT.primaryInk}`, paddingBottom: 1, fontFamily: FT.sans, fontSize: 14 }}>
          Sign in
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
