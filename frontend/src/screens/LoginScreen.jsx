import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FT, Icon, Logo } from '../ds.jsx';

export default function LoginScreen() {
  const navigate = useNavigate();
  const { signIn, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Please fill in all fields'); return; }
    setError(''); setLoading(true);
    try {
      await signIn(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Wrong email or password' : err.message);
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    try { await signInWithGoogle(); } catch (err) { setError(err.message); }
  };

  const field = {
    height: 54, borderRadius: 14, background: FT.paper,
    border: `1px solid ${FT.ink12}`,
    display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px',
    fontFamily: FT.sans, fontSize: 15, color: FT.ink,
  };

  return (
    <div style={{
      width: '100%', minHeight: '100vh', background: FT.cream,
      position: 'relative', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* ambient produce illustration */}
      <div style={{ position: 'absolute', top: -40, right: -60, width: 360, height: 340, pointerEvents: 'none' }}>
        <svg width="360" height="340" viewBox="0 0 360 340" fill="none">
          <ellipse cx="250" cy="120" rx="78" ry="60" fill={FT.butter} transform="rotate(-18 250 120)"/>
          <ellipse cx="250" cy="120" rx="78" ry="60" fill="none" stroke={FT.primaryInk} strokeWidth="1.2" opacity=".14" transform="rotate(-18 250 120)"/>
          <path d="M195 82c-4-18 10-36 28-36-2 20-14 32-28 36z" fill={FT.primary}/>
          <circle cx="320" cy="230" r="52" fill={FT.lime}/>
          <circle cx="320" cy="230" r="52" fill="none" stroke={FT.primaryInk} strokeWidth="1" opacity=".18"/>
          <circle cx="160" cy="60" r="14" fill="#B83A5A"/>
          <path d="M160 46c2-6 8-6 8-6" stroke={FT.primary} strokeWidth="2" strokeLinecap="round" fill="none"/>
        </svg>
      </div>

      {/* logo */}
      <div style={{ padding: '82px 28px 0', position: 'relative', zIndex: 2 }}>
        <Logo size={54} />
      </div>

      {/* headline */}
      <div style={{ padding: '28px 28px 0', position: 'relative', zIndex: 2 }}>
        <div style={{ fontFamily: FT.display, fontSize: 44, lineHeight: 0.98, letterSpacing: -1.2, color: FT.primaryInk, fontWeight: 400 }}>
          Never waste<br />
          <span style={{ fontStyle: 'italic', fontWeight: 300 }}>a good </span>
          <span style={{ fontStyle: 'italic', fontWeight: 300, position: 'relative' }}>
            tomato
            <span style={{ position: 'absolute', bottom: 2, left: 0, right: 0, height: 8, background: FT.tomato, opacity: .35, borderRadius: 2, zIndex: -1 }}/>
          </span>
          <span style={{ fontStyle: 'italic', fontWeight: 300 }}> again.</span>
        </div>
        <div style={{ marginTop: 14, fontFamily: FT.sans, fontSize: 14.5, lineHeight: 1.45, color: FT.ink70, maxWidth: 280 }}>
          Scan a receipt. We'll track every expiry, quietly.
        </div>
      </div>

      {/* form */}
      <div style={{ padding: '28px 24px 0', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative', zIndex: 2 }}>
        {/* Google */}
        <button onClick={handleGoogle} style={{
          height: 54, borderRadius: 14, background: FT.paper, border: `1px solid ${FT.ink12}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          fontFamily: FT.sans, fontSize: 15, fontWeight: 600, color: FT.primaryInk, cursor: 'pointer',
        }}>
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.89 2.68-6.62z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.7H.92v2.33A9 9 0 009 18z" fill="#34A853"/>
            <path d="M3.96 10.72A5.4 5.4 0 013.68 9c0-.6.1-1.18.28-1.72V4.95H.92A9 9 0 000 9c0 1.45.35 2.82.96 4.05l3-2.33z" fill="#FBBC05"/>
            <path d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 00.92 4.95L3.96 7.28C4.67 5.16 6.66 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0', color: FT.ink50, fontFamily: FT.sans, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <div style={{ flex: 1, height: 1, background: FT.ink12 }}/> or <div style={{ flex: 1, height: 1, background: FT.ink12 }}/>
        </div>

        {error && (
          <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(232,85,61,0.1)', border: `1px solid rgba(232,85,61,0.25)`, fontFamily: FT.sans, fontSize: 13, color: FT.tomato }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={field}>
            <div style={{ color: FT.ink50 }}>{Icon.mail(FT.ink50)}</div>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: FT.sans, fontSize: 15, color: FT.ink }}
            />
          </div>
          <div style={{ ...field, position: 'relative' }}>
            <div style={{ color: FT.ink50 }}>{Icon.lock(FT.ink50)}</div>
            <input
              type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: FT.sans, fontSize: 15, color: FT.ink }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: FT.ink50, display: 'flex' }}>
              {showPassword ? Icon.eyeOff(FT.ink50) : Icon.eye(FT.ink50)}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => navigate('/forgot-password')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: FT.sans, fontSize: 13, fontWeight: 500, color: FT.primaryInk }}>
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={loading} style={{
            marginTop: 4, height: 58, borderRadius: 16, background: FT.primaryInk, color: FT.cream,
            border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            fontFamily: FT.sans, fontSize: 16, fontWeight: 600, letterSpacing: -0.1,
            boxShadow: '0 10px 24px rgba(10,31,23,0.22)', cursor: 'pointer', opacity: loading ? 0.7 : 1,
          }}>
            {loading
              ? <div style={{ width: 20, height: 20, border: `2px solid ${FT.lime}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/>
              : <><span>Sign in</span><span style={{ color: FT.lime }}>{Icon.arrow(FT.lime, 2)}</span></>
            }
          </button>
        </form>
      </div>

      <div style={{ flex: 1 }}/>
      <div style={{ paddingBottom: 42, textAlign: 'center', fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>
        New to FreshTrack?{' '}
        <button onClick={() => navigate('/signup')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: FT.primaryInk, fontWeight: 600, borderBottom: `1.5px solid ${FT.primaryInk}`, paddingBottom: 1, fontFamily: FT.sans, fontSize: 14 }}>
          Create an account
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
