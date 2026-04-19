import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FT, Icon, Logo } from '../ds.jsx';

export default function SignupScreen() {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const rules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    match: password.length > 0 && password === confirmPassword,
  };

  const validate = () => {
    if (!fullName.trim()) return 'Full name is required';
    if (!email.trim()) return 'Email is required';
    if (!rules.length) return 'Password must be at least 8 characters';
    if (!rules.upper) return 'Password needs at least one uppercase letter';
    if (!rules.number) return 'Password needs at least one number';
    if (!rules.match) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(''); setLoading(true);
    try { await signUp(email.trim(), password, fullName.trim()); setSuccess(true); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    try { await signInWithGoogle(); } catch (err) { setError(err.message); }
  };

  const field = { height: 54, borderRadius: 14, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', fontFamily: FT.sans, fontSize: 15 };
  const inputStyle = { flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: FT.sans, fontSize: 15, color: FT.ink };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(62,139,90,0.12)', border: `1px solid ${FT.fresh}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          {Icon.check(FT.fresh, 2.5)}
        </div>
        <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>Check your email</div>
        <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, maxWidth: 280, marginBottom: 24 }}>
          We sent a confirmation link to <strong style={{ color: FT.primaryInk }}>{email}</strong>.
        </div>
        <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: FT.sans, fontSize: 14, color: FT.ink70, fontWeight: 500 }}>Back to sign in</button>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '72px 28px 0' }}>
        <Logo size={44}/>
        <div style={{ marginTop: 24 }}>
          <div style={{ fontFamily: FT.display, fontSize: 36, lineHeight: 1, letterSpacing: -1, color: FT.primaryInk, fontWeight: 400 }}>
            Join <span style={{ fontStyle: 'italic', fontWeight: 300 }}>FreshTrack</span>
          </div>
          <div style={{ marginTop: 8, fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>Start tracking your groceries today.</div>
        </div>
      </div>

      <div style={{ padding: '28px 24px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button onClick={handleGoogle} style={{ height: 54, borderRadius: 14, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: FT.sans, fontSize: 15, fontWeight: 600, color: FT.primaryInk, cursor: 'pointer' }}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.89 2.68-6.62z" fill="#4285F4"/><path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.7H.92v2.33A9 9 0 009 18z" fill="#34A853"/><path d="M3.96 10.72A5.4 5.4 0 013.68 9c0-.6.1-1.18.28-1.72V4.95H.92A9 9 0 000 9c0 1.45.35 2.82.96 4.05l3-2.33z" fill="#FBBC05"/><path d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 00.92 4.95L3.96 7.28C4.67 5.16 6.66 3.58 9 3.58z" fill="#EA4335"/></svg>
          Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0', color: FT.ink50, fontFamily: FT.sans, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <div style={{ flex: 1, height: 1, background: FT.ink12 }}/> or <div style={{ flex: 1, height: 1, background: FT.ink12 }}/>
        </div>

        {error && <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(232,85,61,0.1)', border: `1px solid rgba(232,85,61,0.25)`, fontFamily: FT.sans, fontSize: 13, color: FT.tomato }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={field}>
            {Icon.user(FT.ink50)}
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full name" style={inputStyle}/>
          </div>
          <div style={field}>
            {Icon.mail(FT.ink50)}
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" style={inputStyle}/>
          </div>
          <div style={{ ...field, position: 'relative' }}>
            {Icon.lock(FT.ink50)}
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={inputStyle}/>
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: FT.ink50 }}>
              {showPassword ? Icon.eyeOff(FT.ink50) : Icon.eye(FT.ink50)}
            </button>
          </div>
          <div style={field}>
            {Icon.lock(FT.ink50)}
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm password" style={inputStyle}/>
          </div>

          {password.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: '0 4px' }}>
              {[['length','8+ characters'],['upper','Uppercase letter'],['number','One number'],['match','Passwords match']].map(([k,t]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: FT.sans, fontSize: 12, color: rules[k] ? FT.fresh : FT.ink50 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: rules[k] ? FT.fresh : FT.ink30 }}/>{t}
                </div>
              ))}
            </div>
          )}

          <button type="submit" disabled={loading} style={{ marginTop: 4, height: 58, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: FT.sans, fontSize: 16, fontWeight: 600, boxShadow: '0 10px 24px rgba(10,31,23,0.22)', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? <div style={{ width: 20, height: 20, border: `2px solid ${FT.lime}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/> : 'Create account'}
          </button>
        </form>
      </div>

      <div style={{ flex: 1 }}/>
      <div style={{ paddingBottom: 42, textAlign: 'center', fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>
        Already have an account?{' '}
        <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: FT.primaryInk, fontWeight: 600, borderBottom: `1.5px solid ${FT.primaryInk}`, paddingBottom: 1, fontFamily: FT.sans, fontSize: 14 }}>Sign in</button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
