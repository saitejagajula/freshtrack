import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FT, Icon, Logo } from '../ds.jsx';

const steps = [
  {
    num: '01',
    icon: Icon.camera,
    label: 'Snap a receipt',
    sub: 'Point your camera at any grocery receipt',
    tint: '#E9EFDA',
    dot: FT.fresh,
  },
  {
    num: '02',
    icon: Icon.sparkle,
    label: 'AI reads every item',
    sub: 'Category, expiry & shelf life — instantly',
    tint: '#F0EADB',
    dot: FT.butter,
  },
  {
    num: '03',
    icon: Icon.bell,
    label: 'Know what to use',
    sub: 'Freshness dashboard & recipe ideas before things expire',
    tint: '#F1DCD4',
    dot: FT.tomato,
  },
];

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

      {/* ambient background blobs */}
      <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: FT.lime, opacity: 0.18, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 60, right: -40, width: 160, height: 160, borderRadius: '50%', background: FT.butter, opacity: 0.22, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 180, left: -60, width: 200, height: 200, borderRadius: '50%', background: FT.tomato, opacity: 0.08, pointerEvents: 'none' }} />

      {/* top bar */}
      <div style={{ padding: '62px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
        <Logo size={42} />
        <button
          onClick={() => navigate('/login')}
          style={{
            height: 36, padding: '0 16px', borderRadius: 999,
            border: `1.5px solid ${FT.ink12}`, background: FT.paper,
            fontFamily: FT.sans, fontSize: 13, fontWeight: 600,
            color: FT.primaryInk, cursor: 'pointer',
          }}
        >
          Sign in
        </button>
      </div>

      {/* headline */}
      <div style={{ padding: '36px 24px 0', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: `${FT.primary}14`, marginBottom: 16 }}>
          <span style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 700, color: FT.primary, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            AI Pantry Tracker
          </span>
        </div>
        <div style={{ fontFamily: FT.display, fontSize: 46, lineHeight: 0.96, letterSpacing: -1.4, color: FT.primaryInk, fontWeight: 400 }}>
          Never waste<br />
          <span style={{ fontStyle: 'italic', fontWeight: 300 }}>a good </span>
          <span style={{ position: 'relative', fontStyle: 'italic', fontWeight: 300 }}>
            tomato
            <span style={{ position: 'absolute', bottom: 3, left: 0, right: 0, height: 9, background: FT.tomato, opacity: 0.3, borderRadius: 3, zIndex: -1 }} />
          </span>
          <span style={{ fontStyle: 'italic', fontWeight: 300 }}> again.</span>
        </div>
        <div style={{ marginTop: 16, fontFamily: FT.sans, fontSize: 15, lineHeight: 1.5, color: FT.ink70, maxWidth: 290 }}>
          Scan a receipt. We track every expiry, quietly.
        </div>
      </div>

      {/* steps */}
      <div
        style={{
          padding: '36px 24px 0',
          display: 'flex', flexDirection: 'column', gap: 12,
          position: 'relative', zIndex: 2,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transition: 'opacity 0.4s ease, transform 0.4s ease',
        }}
      >
        {steps.map((step, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 16,
            padding: '16px 18px', borderRadius: 18,
            background: step.tint,
            border: `1px solid ${FT.ink06}`,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 14, flexShrink: 0,
              background: FT.paper, border: `1px solid ${FT.ink12}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {step.icon(FT.primaryInk, 1.7)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                <span style={{ fontFamily: FT.sans, fontSize: 10, fontWeight: 800, color: step.dot, letterSpacing: 1.5 }}>{step.num}</span>
                <span style={{ fontFamily: FT.sans, fontSize: 14, fontWeight: 700, color: FT.primaryInk, letterSpacing: -0.2 }}>{step.label}</span>
              </div>
              <div style={{ fontFamily: FT.sans, fontSize: 12.5, color: FT.ink50, lineHeight: 1.4 }}>{step.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={{
        marginTop: 'auto', padding: '32px 24px 48px',
        display: 'flex', flexDirection: 'column', gap: 10,
        position: 'relative', zIndex: 2,
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.4s ease 0.15s, transform 0.4s ease 0.15s',
      }}>
        <button
          onClick={() => navigate('/signup')}
          style={{
            height: 58, borderRadius: 16, background: FT.primaryInk, color: FT.cream,
            border: 'none', fontFamily: FT.sans, fontSize: 16, fontWeight: 700,
            letterSpacing: -0.2, cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(10,31,23,0.22)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          Get Started — It's Free
          <span style={{ color: FT.lime }}>{Icon.arrow(FT.lime, 2)}</span>
        </button>
        <button
          onClick={() => navigate('/login')}
          style={{
            height: 48, borderRadius: 14, background: 'transparent',
            border: `1.5px solid ${FT.ink12}`, fontFamily: FT.sans,
            fontSize: 14, fontWeight: 500, color: FT.ink70, cursor: 'pointer',
          }}
        >
          Already have an account?{' '}
          <span style={{ color: FT.primaryInk, fontWeight: 700 }}>Sign in</span>
        </button>
      </div>
    </div>
  );
}
