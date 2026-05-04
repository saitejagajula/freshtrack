import { FT, Icon } from '../ds.jsx';

export default function RejectPopup({ reason, suggestion, imageType, onClose, onRetry }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(10,31,23,0.45)', backdropFilter: 'blur(4px)' }}>
      <div style={{ width: '100%', maxWidth: 390, background: FT.cream, borderRadius: '26px 26px 0 0', border: `1px solid ${FT.ink12}`, padding: '0 0 40px', position: 'relative' }}>

        {/* pull handle */}
        <div style={{ width: 36, height: 4, background: FT.ink30, borderRadius: 2, margin: '14px auto 0' }} />

        {/* close */}
        <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 16, width: 32, height: 32, borderRadius: 999, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.close(FT.ink70, 2)}
        </button>

        <div style={{ padding: '24px 24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          {/* icon */}
          <div style={{ width: 64, height: 64, borderRadius: 20, background: `${FT.tomato}14`, border: `1px solid ${FT.tomato}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 9v5M12 17h.01" stroke={FT.tomato} strokeWidth="2" strokeLinecap="round"/>
              <path d="M10.3 4.4L2.7 17.5A2 2 0 004.4 20.5h15.2a2 2 0 001.7-3L13.7 4.4a2 2 0 00-3.4 0z" stroke={FT.tomato} strokeWidth="1.7" strokeLinejoin="round"/>
            </svg>
          </div>

          <div style={{ fontFamily: FT.display, fontSize: 26, fontWeight: 400, letterSpacing: -0.6, color: FT.primaryInk, marginBottom: 8 }}>
            Not a grocery receipt
          </div>

          <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, lineHeight: 1.5, maxWidth: 280, marginBottom: imageType ? 6 : 20 }}>
            {reason || 'This image does not appear to be a grocery receipt.'}
          </div>

          {imageType && (
            <div style={{ fontFamily: FT.sans, fontSize: 12, color: FT.ink50, marginBottom: 16 }}>Detected: {imageType}</div>
          )}

          {suggestion && (
            <div style={{ width: '100%', padding: '12px 14px', borderRadius: 14, background: FT.paper, border: `1px solid ${FT.ink12}`, fontFamily: FT.sans, fontSize: 13, color: FT.ink70, lineHeight: 1.45, textAlign: 'left', marginBottom: 24 }}>
              {suggestion}
            </div>
          )}
        </div>

        {/* buttons */}
        <div style={{ padding: '0 20px', display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, height: 54, borderRadius: 16, background: 'transparent', border: `1.5px solid ${FT.ink12}`, fontFamily: FT.sans, fontSize: 15, fontWeight: 500, color: FT.ink70, cursor: 'pointer' }}>
            Cancel
          </button>
          <button onClick={onRetry} style={{ flex: 1, height: 54, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none', fontFamily: FT.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer', boxShadow: '0 8px 20px rgba(10,31,23,0.2)' }}>
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
