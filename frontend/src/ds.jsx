// FreshTrack Design System — converted from Claude Design export

export const FT = {
  primary:    '#143A2B',
  primaryInk: '#0A1F17',
  cream:      '#F5F1E8',
  creamDeep:  '#EDE6D4',
  paper:      '#FFFDF7',
  lime:       '#C8E66B',
  limeDeep:   '#9BC33E',
  tomato:     '#E8553D',
  butter:     '#F5C14A',
  berry:      '#B83A5A',
  fresh:      '#3E8B5A',
  warn:       '#E09B2D',
  danger:     '#D94A32',
  ink:        '#1A1814',
  ink70:      'rgba(26,24,20,0.72)',
  ink50:      'rgba(26,24,20,0.54)',
  ink30:      'rgba(26,24,20,0.32)',
  ink12:      'rgba(26,24,20,0.12)',
  ink06:      'rgba(26,24,20,0.06)',
  hair:       'rgba(26,24,20,0.08)',
  display:    '"Fraunces", Georgia, serif',
  sans:       '"Inter Tight", -apple-system, system-ui, sans-serif',
  mono:       '"JetBrains Mono", ui-monospace, Menlo, monospace',
};

export const Icon = {
  menu:    (c='currentColor', s=1.8) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  bell:    (c='currentColor', s=1.7) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6z" stroke={c} strokeWidth={s} strokeLinejoin="round"/><path d="M10 19a2 2 0 004 0" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  scan:    (c='currentColor', s=2)   => <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3 7V5a2 2 0 012-2h2M21 7V5a2 2 0 00-2-2h-2M3 17v2a2 2 0 002 2h2M21 17v2a2 2 0 01-2 2h-2M7 12h10" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  home:    (c='currentColor', s=1.7) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1v-9z" stroke={c} strokeWidth={s} strokeLinejoin="round"/></svg>,
  list:    (c='currentColor', s=1.7) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  chart:   (c='currentColor', s=1.7) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 20V10M12 20V4M19 20v-7" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  user:    (c='currentColor', s=1.7) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={c} strokeWidth={s}/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  camera:  (c='currentColor', s=1.7) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 8a2 2 0 012-2h2l2-2h4l2 2h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8z" stroke={c} strokeWidth={s} strokeLinejoin="round"/><circle cx="12" cy="13" r="3.5" stroke={c} strokeWidth={s}/></svg>,
  gallery: (c='currentColor', s=1.7) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke={c} strokeWidth={s}/><path d="M3 16l5-5 4 4 3-3 6 6" stroke={c} strokeWidth={s} strokeLinejoin="round"/><circle cx="9" cy="9" r="1.6" fill={c}/></svg>,
  arrow:   (c='currentColor', s=1.8) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-5-5l5 5-5 5" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round"/></svg>,
  back:    (c='currentColor', s=2)   => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round"/></svg>,
  plus:    (c='currentColor', s=2)   => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  check:   (c='currentColor', s=2.2) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round"/></svg>,
  close:   (c='currentColor', s=2)   => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  eye:     (c='currentColor', s=1.7) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke={c} strokeWidth={s}/><circle cx="12" cy="12" r="3" stroke={c} strokeWidth={s}/></svg>,
  eyeOff:  (c='currentColor', s=1.7) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  mail:    (c='currentColor', s=1.7) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke={c} strokeWidth={s}/><path d="M3 7l9 6 9-6" stroke={c} strokeWidth={s}/></svg>,
  lock:    (c='currentColor', s=1.7) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="4" y="11" width="16" height="10" rx="2" stroke={c} strokeWidth={s}/><path d="M8 11V8a4 4 0 018 0v3" stroke={c} strokeWidth={s}/></svg>,
  sparkle: (c='currentColor', s=1.5) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" stroke={c} strokeWidth={s} strokeLinejoin="round"/></svg>,
  trash:   (c='currentColor', s=1.7) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke={c} strokeWidth={s} strokeLinejoin="round"/></svg>,
  edit:    (c='currentColor', s=1.7) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 20h4L20 8l-4-4L4 16v4z" stroke={c} strokeWidth={s} strokeLinejoin="round"/></svg>,
  filter:  (c='currentColor', s=1.7) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 5h16M7 12h10M10 19h4" stroke={c} strokeWidth={s} strokeLinecap="round"/></svg>,
  sort:    (c='currentColor', s=1.7) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round"/></svg>,
  leaf:    (c='currentColor')        => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20 4c-9 0-14 5-14 12 0 2 1 4 1 4s4-1 6-3c3-3 7-5 7-13z" fill={c}/><path d="M4 20c4-6 8-9 14-12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".5"/></svg>,
};

export const CatGlyph = {
  produce:  (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><path d="M16 6c-4 0-8 3-8 8s4 12 8 12 8-8 8-12-4-8-8-8z" fill={c}/><path d="M16 6c0-2 2-4 4-4" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  dairy:    (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><path d="M11 4h10l1 4-2 3v17a2 2 0 01-2 2h-4a2 2 0 01-2-2V11l-2-3 1-4z" fill={c}/><path d="M11 8h10" stroke="#F5F1E8" strokeWidth="1.2"/></svg>,
  meat:     (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><path d="M6 16c0-5 4-10 10-10s10 5 10 10-4 10-10 10S6 21 6 16z" fill={c}/><circle cx="16" cy="16" r="4" fill="#F5F1E8" opacity=".3"/></svg>,
  snacks:   (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><path d="M8 8l16-2v20l-16 2V8z" fill={c}/></svg>,
  pantry:   (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><rect x="7" y="5" width="18" height="22" rx="2" fill={c}/><path d="M7 12h18M7 19h18" stroke="#F5F1E8" strokeWidth="1" opacity=".4"/></svg>,
  medicine: (s=28, c='#0A1F17') => <svg width={s} height={s} viewBox="0 0 32 32" fill="none"><rect x="4" y="10" width="24" height="12" rx="6" fill={c}/><path d="M16 10v12" stroke="#F5F1E8" strokeWidth="1.5"/></svg>,
};

export function Pill({ children, bg = FT.primaryInk, fg = FT.cream, size = 'md', style = {} }) {
  const sizes = { sm: { h: 22, px: 8, fs: 11 }, md: { h: 28, px: 12, fs: 12 }, lg: { h: 34, px: 14, fs: 13 } };
  const s = sizes[size];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      height: s.h, padding: `0 ${s.px}px`, borderRadius: 999,
      background: bg, color: fg, fontFamily: FT.sans, fontSize: s.fs,
      fontWeight: 600, letterSpacing: -0.1, whiteSpace: 'nowrap', ...style,
    }}>{children}</span>
  );
}

export function FreshDot({ state = 'fresh', size = 8 }) {
  const c = state === 'fresh' ? FT.fresh : state === 'warn' ? FT.warn : FT.danger;
  return <span style={{ width: size, height: size, borderRadius: 999, background: c, display: 'inline-block' }} />;
}

export function Logo({ size = 44, color = FT.primaryInk }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28,
      background: color, position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 14px rgba(10,31,23,0.18)',
    }}>
      <span style={{
        fontFamily: FT.display, fontWeight: 500, fontStyle: 'italic',
        fontSize: size * 0.66, color: FT.cream, lineHeight: 1, letterSpacing: -1,
        marginTop: -2,
      }}>F</span>
      <span style={{
        position: 'absolute', right: size * 0.16, top: size * 0.18,
        width: size * 0.16, height: size * 0.16, borderRadius: '50% 0 50% 50%',
        background: FT.lime, transform: 'rotate(-20deg)',
      }} />
    </div>
  );
}

export function TabBar({ active = 'home', onScan }) {
  const tab = (key, label, icon) => {
    const on = active === key;
    return (
      <div key={key} style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        color: on ? FT.primaryInk : FT.ink50, paddingTop: 10, cursor: 'pointer',
      }}>
        {icon(on ? FT.primaryInk : FT.ink50, 1.7)}
        <span style={{ fontFamily: FT.sans, fontSize: 10.5, fontWeight: on ? 600 : 500, letterSpacing: 0.1 }}>{label}</span>
      </div>
    );
  };
  return (
    <div style={{
      position: 'fixed', left: '50%', transform: 'translateX(-50%)',
      bottom: 0, width: '100%', maxWidth: 390, height: 92,
      background: FT.paper, borderTop: `1px solid ${FT.hair}`,
      display: 'flex', alignItems: 'flex-start',
      paddingBottom: 26, zIndex: 30,
    }}>
      {tab('home', 'Home', Icon.home)}
      {tab('items', 'Items', Icon.list)}
      <div style={{ flex: 1, position: 'relative', cursor: 'pointer' }} onClick={onScan}>
        <div style={{
          position: 'absolute', left: '50%', top: -26, transform: 'translateX(-50%)',
          width: 62, height: 62, borderRadius: 999, background: FT.primaryInk,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 10px 22px rgba(10,31,23,0.3), 0 0 0 5px ${FT.paper}`,
        }}>
          <div style={{ color: FT.lime }}>{Icon.scan(FT.lime, 2.2)}</div>
        </div>
        <div style={{
          textAlign: 'center', paddingTop: 44,
          fontFamily: FT.sans, fontSize: 10.5, fontWeight: 600, color: FT.primaryInk,
        }}>Scan</div>
      </div>
      {tab('stats', 'Stats', Icon.chart)}
      {tab('me', 'Profile', Icon.user)}
    </div>
  );
}
