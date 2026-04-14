import { useState } from 'react';
import { Eye, EyeOff, Check, X, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function PasswordRule({ met, text }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs ${met ? 'text-[#c8f53c]' : 'text-white/30'}`}>
      {met ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      {text}
    </div>
  );
}

export default function SignupScreen() {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
    if (!/\S+@\S+\.\S+/.test(email)) return 'Enter a valid email';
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
    setError('');
    setLoading(true);
    try {
      await signUp(email.trim(), password, fullName.trim());
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err.message);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 bg-[#c8f53c]/15 border border-[#c8f53c]/30 rounded-2xl flex items-center justify-center mb-6">
          <Check className="w-8 h-8 text-[#c8f53c]" strokeWidth={2.5} />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
        <p className="text-sm text-white/40 mb-6 max-w-[280px]">
          We sent a confirmation link to <span className="text-white">{email}</span>. Click it to activate your account.
        </p>
        <button onClick={() => navigate('/login')} className="text-white/60 hover:text-white text-sm font-medium transition-colors">
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col px-6 py-12">
      <div className="flex items-center justify-center gap-2 mb-12 pt-8">
        <div className="w-8 h-8 bg-[#c8f53c] rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(200,245,60,0.3)]">
          <Leaf className="w-4 h-4 text-black" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-semibold text-white">FreshTrack</span>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Create account</h1>
        <p className="text-sm text-white/40">Start tracking your groceries</p>
      </div>

      {/* Google Sign Up */}
      <button
        onClick={handleGoogle}
        className="w-full py-3.5 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 text-white font-medium text-sm rounded-[14px] transition-all duration-200 flex items-center justify-center gap-3 mb-6"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-xs text-white/30">or</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-xl backdrop-blur-sm">
          <p className="text-sm text-[#ef4444]">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <div className="space-y-4 mb-4">
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name"
            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-[14px] text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all duration-200"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full px-4 py-3.5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-[14px] text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all duration-200"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3.5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-[14px] text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all duration-200 pr-12"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {password.length > 0 && (
            <div className="px-1 grid grid-cols-2 gap-1">
              <PasswordRule met={rules.length} text="8+ characters" />
              <PasswordRule met={rules.upper} text="Uppercase letter" />
              <PasswordRule met={rules.number} text="One number" />
              <PasswordRule met={rules.match} text="Passwords match" />
            </div>
          )}

          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full px-4 py-3.5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-[14px] text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all duration-200 pr-12"
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#c8f53c] hover:bg-[#b8e030] disabled:opacity-50 text-black font-black text-base rounded-[14px] transition-all duration-200 shadow-[0_4px_20px_rgba(200,245,60,0.35)] flex items-center justify-center gap-2"
        >
          {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : 'Create account'}
        </button>
      </form>

      <div className="mt-auto pt-6 text-center">
        <span className="text-sm text-white/30">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="text-white hover:text-white/80 font-medium transition-colors">
            Sign in
          </button>
        </span>
      </div>
    </div>
  );
}
