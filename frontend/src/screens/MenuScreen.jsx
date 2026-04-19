import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FT, Icon } from '../ds.jsx';

const menuIcon = {
  bell:  (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6z" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/><path d="M10 19a2 2 0 004 0" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
  chart: (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 20V10M12 20V4M19 20v-7" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  box:   (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 8l9-4 9 4-9 4-9-4z" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/><path d="M3 8v9l9 4 9-4V8M12 12v9" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/></svg>,
  info:  (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.7"/><path d="M12 11v6M12 7.5v.01" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  out:   (c) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 17l5-5-5-5M20 12H9M12 4H5a2 2 0 00-2 2v12a2 2 0 002 2h7" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

const items = [
  { icon: menuIcon.bell,  label: 'Notifications',    badge: 'Soon' },
  { icon: menuIcon.chart, label: 'My Statistics',    badge: 'Soon' },
  { icon: menuIcon.box,   label: 'My Products',      badge: 'Soon' },
  { icon: menuIcon.info,  label: 'About FreshTrack', badge: null  },
];

export default function MenuScreen({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email || '';
  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleSignOut = async () => {
    onClose();
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(10,31,23,0.45)',
          backdropFilter: 'blur(4px)', zIndex: 40,
          opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.28s ease',
        }}
      />

      {/* drawer */}
      <div style={{
        position: 'fixed', top: 0, height: '100%', width: '82%', maxWidth: 320, zIndex: 50,
        right: 'max(0px, calc((100vw - 390px) / 2))',
        transform: isOpen ? 'translateX(0)' : 'translateX(calc(100% + max(0px, (100vw - 390px) / 2)))',
        transition: 'transform 0.3s cubic-bezier(0.32,0,0.15,1)',
      }}>
        <div style={{
          width: '100%', height: '100%', background: FT.cream,
          borderTopLeftRadius: 24, borderBottomLeftRadius: 24,
          boxShadow: '-30px 0 60px rgba(10,31,23,0.22), -1px 0 0 rgba(10,31,23,0.06)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative',
        }}>
          {/* lime blob */}
          <div style={{
            position: 'absolute', top: -80, right: -80, width: 240, height: 240,
            borderRadius: 999, background: FT.lime, opacity: 0.18,
            filter: 'blur(2px)', pointerEvents: 'none',
          }}/>

          {/* close button */}
          <div style={{ padding: '54px 22px 0', display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 2 }}>
            <button onClick={onClose} style={{
              width: 38, height: 38, borderRadius: 12, background: FT.paper,
              border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer',
            }}>
              {Icon.close(FT.primaryInk, 2)}
            </button>
          </div>

          {/* profile */}
          <div style={{ padding: '22px 24px 22px', position: 'relative', zIndex: 2 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 999, background: FT.primaryInk,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 18px rgba(10,31,23,0.22)', position: 'relative',
            }}>
              <span style={{
                fontFamily: FT.display, fontSize: 30, fontStyle: 'italic', fontWeight: 500,
                color: FT.lime, lineHeight: 1, marginTop: -2, letterSpacing: -1,
              }}>{initial}</span>
              <div style={{
                position: 'absolute', right: 2, bottom: 2, width: 14, height: 14,
                borderRadius: 999, background: FT.fresh, border: `2.5px solid ${FT.cream}`,
              }}/>
            </div>
            <div style={{
              marginTop: 14, fontFamily: FT.display, fontSize: 24, fontWeight: 400,
              letterSpacing: -0.5, color: FT.primaryInk, lineHeight: 1.1,
            }}>
              {displayName.split(' ')[0]}{' '}
              <span style={{ fontStyle: 'italic', fontWeight: 300 }}>{displayName.split(' ').slice(1).join(' ')}</span>
            </div>
            <div style={{ marginTop: 4, fontFamily: FT.sans, fontSize: 13.5, color: FT.ink70 }}>
              {displayEmail}
            </div>

            <div style={{ marginTop: 14, display: 'flex', gap: 6 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px',
                borderRadius: 999, background: FT.paper, border: `1px solid ${FT.ink12}`,
                fontFamily: FT.sans, fontSize: 11.5, fontWeight: 600, color: FT.primaryInk,
              }}>
                <span style={{ color: FT.lime }}>{Icon.sparkle(FT.limeDeep, 1.5)}</span>
                Free plan
              </span>
            </div>
          </div>

          <div style={{ height: 1, background: FT.hair, margin: '0 20px' }}/>

          {/* menu items */}
          <div style={{ padding: '10px 12px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {items.map((it, i) => (
              <div key={i} style={{
                height: 56, padding: '0 12px', borderRadius: 14,
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 999, background: FT.creamDeep,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{it.icon(FT.primaryInk)}</div>
                <div style={{
                  flex: 1, fontFamily: FT.sans, fontSize: 15, fontWeight: 500,
                  color: FT.primaryInk, letterSpacing: -0.15,
                }}>{it.label}</div>
                {it.badge ? (
                  <span style={{
                    height: 22, padding: '0 10px', borderRadius: 999,
                    background: 'rgba(200,230,107,0.35)', color: FT.primary,
                    display: 'inline-flex', alignItems: 'center',
                    fontFamily: FT.sans, fontSize: 11, fontWeight: 600,
                    letterSpacing: 0.3, textTransform: 'uppercase',
                  }}>{it.badge}</span>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke={FT.ink30} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                )}
              </div>
            ))}
          </div>

          <div style={{ height: 1, background: FT.hair, margin: '14px 20px 0' }}/>

          {/* savings card */}
          <div style={{ padding: '16px 20px 0' }}>
            <div style={{
              borderRadius: 18, background: FT.primaryInk, color: FT.cream,
              padding: '14px 16px', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', right: -30, bottom: -30, width: 110, height: 110,
                borderRadius: 999, background: FT.lime, opacity: 0.14,
              }}/>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontFamily: FT.sans, fontSize: 10.5, fontWeight: 700,
                letterSpacing: 0.8, textTransform: 'uppercase', color: FT.lime,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: 999, background: FT.lime }}/>
                This week
              </div>
              <div style={{
                marginTop: 6, fontFamily: FT.display, fontSize: 19, fontWeight: 400,
                letterSpacing: -0.3, lineHeight: 1.15, color: FT.cream,
              }}>
                Track items to see your savings.
              </div>
            </div>
          </div>

          <div style={{ flex: 1 }}/>

          {/* sign out */}
          <div style={{ padding: '0 12px 36px' }}>
            <button onClick={handleSignOut} style={{
              width: '100%', height: 56, padding: '0 12px', borderRadius: 14,
              display: 'flex', alignItems: 'center', gap: 14,
              background: 'none', border: 'none', cursor: 'pointer',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 999, background: 'rgba(217,74,50,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>{menuIcon.out(FT.danger)}</div>
              <div style={{
                flex: 1, fontFamily: FT.sans, fontSize: 15, fontWeight: 600,
                color: FT.danger, letterSpacing: -0.15, textAlign: 'left',
              }}>Sign out</div>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
