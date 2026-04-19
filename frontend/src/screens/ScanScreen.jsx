import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { Camera as CapCamera } from '@capacitor/camera';
import { validateImage, extractItems, fileToBase64, checkDuplicate } from '../services/api';
import RejectPopup from '../components/RejectPopup';
import { FT, Icon, TabBar } from '../ds.jsx';

const STATES = { IDLE: 'idle', VALIDATING: 'validating', EXTRACTING: 'extracting', INVALID: 'invalid', DUPLICATE: 'duplicate', ERROR: 'error' };

export default function ScanScreen() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const [scanState, setScanState] = useState(STATES.IDLE);
  const [rejectInfo, setRejectInfo] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const processBase64 = async (base64) => {
    try {
      setScanState(STATES.VALIDATING);
      const validation = await validateImage(base64);
      if (!validation.is_bill) {
        setRejectInfo({ reason: validation.reason, suggestion: validation.suggestion, imageType: validation.image_type });
        setScanState(STATES.INVALID);
        return;
      }
      setScanState(STATES.EXTRACTING);
      const extraction = await extractItems(base64);
      if (!extraction.valid) {
        setErrorMessage(extraction.error || 'Could not extract items from this image.');
        setScanState(STATES.ERROR);
        return;
      }
      if (extraction.store_name && extraction.purchase_date && extraction.items?.length) {
        const { exists } = await checkDuplicate(extraction.store_name, extraction.purchase_date, extraction.items.map(i => i.name));
        if (exists) { setScanState(STATES.DUPLICATE); return; }
      }
      navigate('/review', { state: { items: extraction.items, storeName: extraction.store_name, storeType: extraction.store_type, purchaseDate: extraction.purchase_date, batchId: crypto.randomUUID() } });
    } catch (err) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
      setScanState(STATES.ERROR);
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    const base64 = await fileToBase64(file);
    await processBase64(base64);
  };

  const handleFileChange = (e) => { const file = e.target.files?.[0]; if (file) processFile(file); e.target.value = ''; };

  const handleCameraClick = async () => {
    if (!Capacitor.isNativePlatform()) { cameraInputRef.current?.click(); return; }
    try {
      const photo = await CapCamera.getPhoto({ quality: 90, allowEditing: false, resultType: 'dataUrl', source: 'camera' });
      if (photo.dataUrl) await processBase64(photo.dataUrl);
    } catch { /* cancelled */ }
  };

  const handleRetry = () => { setRejectInfo(null); setErrorMessage(''); setScanState(STATES.IDLE); };
  const isLoading = scanState === STATES.VALIDATING || scanState === STATES.EXTRACTING;

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, position: 'relative', paddingBottom: 100 }}>
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFileChange}/>
      <input ref={galleryInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange}/>

      {/* header */}
      <div style={{ padding: '58px 20px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => navigate(-1)} style={{ width: 40, height: 40, borderRadius: 12, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.back(FT.primaryInk)}
        </button>
        <div style={{ fontFamily: FT.sans, fontSize: 13, fontWeight: 600, color: FT.ink70, letterSpacing: 0.5, textTransform: 'uppercase' }}>New entry</div>
      </div>

      {/* hero illustration */}
      <div style={{ padding: '18px 20px 0' }}>
        <div style={{ borderRadius: 26, background: FT.primaryInk, position: 'relative', overflow: 'hidden', height: 258, boxShadow: '0 14px 28px rgba(10,31,23,0.18)' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 20% 10%, rgba(200,230,107,0.18), transparent 45%), radial-gradient(circle at 85% 90%, rgba(200,230,107,0.1), transparent 50%)' }}/>

          {/* receipt */}
          <div style={{ position: 'absolute', left: '50%', top: 28, transform: 'translateX(-58%) rotate(-6deg)', width: 138, height: 208, background: FT.cream, borderRadius: 4, boxShadow: '0 18px 38px rgba(0,0,0,0.35)', padding: '14px 12px', fontFamily: FT.mono, fontSize: 8.5, color: FT.primaryInk, lineHeight: 1.5 }}>
            <div style={{ textAlign: 'center', fontWeight: 700, fontSize: 10, letterSpacing: 1 }}>WHOLE HARVEST</div>
            <div style={{ textAlign: 'center', fontSize: 7, color: FT.ink50 }}>Today</div>
            <div style={{ borderTop: `1px dashed ${FT.ink30}`, margin: '7px 0' }}/>
            {['ROMA TOMATO','SOURDOUGH','WHOLE MILK','BABY SPINACH','GREEK YOGURT','BANANAS','CHEDDAR','LEMONS'].map((l, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{l}</span><span style={{ color: FT.ink50 }}>{(3 + i * 0.7).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: `1px dashed ${FT.ink30}`, margin: '7px 0' }}/>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>TOTAL</span><span>38.14</span></div>
          </div>

          {/* scan line */}
          {isLoading && <div style={{ position: 'absolute', left: '10%', right: '40%', top: 140, height: 2, background: FT.lime, boxShadow: `0 0 20px ${FT.lime}`, borderRadius: 2, animation: 'scanMove 1.5s ease-in-out infinite' }}/>}

          {/* lime wedge */}
          <div style={{ position: 'absolute', right: 28, top: 46 }}>
            <svg width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="30" fill={FT.lime}/><circle cx="36" cy="36" r="22" fill={FT.paper} opacity=".3"/><g stroke={FT.primaryInk} strokeWidth="1.5" opacity=".4"><line x1="36" y1="16" x2="36" y2="56"/><line x1="16" y1="36" x2="56" y2="36"/></g><circle cx="36" cy="36" r="30" fill="none" stroke={FT.primaryInk} strokeWidth="1.5" opacity=".5"/></svg>
          </div>

          {/* AI ribbon */}
          <div style={{ position: 'absolute', left: 20, top: 20, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: 'rgba(200,230,107,0.16)', fontFamily: FT.sans, fontSize: 11, fontWeight: 600, color: FT.lime, letterSpacing: 0.3 }}>
            {Icon.sparkle(FT.lime, 1.7)} AI RECEIPT READ
          </div>
        </div>
      </div>

      {scanState === STATES.DUPLICATE ? (
        <div style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>Already scanned</div>
          <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, marginBottom: 24 }}>This receipt has already been added to your pantry.</div>
          <button onClick={() => navigate('/dashboard')} style={{ width: '100%', height: 56, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none', fontFamily: FT.sans, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>Go to Dashboard</button>
          <button onClick={handleRetry} style={{ width: '100%', marginTop: 10, height: 48, borderRadius: 14, background: 'transparent', color: FT.ink70, border: `1px solid ${FT.ink12}`, fontFamily: FT.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>Scan Another</button>
        </div>
      ) : scanState === STATES.ERROR ? (
        <div style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>Something went wrong</div>
          <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, marginBottom: 24 }}>{errorMessage}</div>
          <button onClick={handleRetry} style={{ width: '100%', height: 56, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none', fontFamily: FT.sans, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>Try Again</button>
        </div>
      ) : isLoading ? (
        <div style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>
            {scanState === STATES.VALIDATING ? 'Checking image…' : 'Extracting items…'}
          </div>
          <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>
            {scanState === STATES.VALIDATING ? 'Verifying this is a grocery bill' : 'Reading all items from your receipt'}
          </div>
        </div>
      ) : (
        <>
          {/* title */}
          <div style={{ padding: '22px 24px 0' }}>
            <div style={{ fontFamily: FT.display, fontSize: 34, lineHeight: 1, letterSpacing: -1, color: FT.primaryInk, fontWeight: 400 }}>
              Scan your <span style={{ fontStyle: 'italic', fontWeight: 300 }}>receipt</span>
            </div>
            <div style={{ fontFamily: FT.sans, fontSize: 14.5, lineHeight: 1.45, color: FT.ink70, marginTop: 6 }}>
              We'll read every item and predict its shelf life — usually in under four seconds.
            </div>
          </div>

          {/* action buttons */}
          <div style={{ padding: '20px 20px 0', display: 'flex', gap: 10 }}>
            <button onClick={handleCameraClick} style={{ flex: 1, height: 64, borderRadius: 18, background: FT.primaryInk, color: FT.cream, border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontFamily: FT.sans, fontWeight: 600, boxShadow: '0 12px 22px rgba(10,31,23,0.22)', cursor: 'pointer' }}>
              <div style={{ color: FT.lime }}>{Icon.camera(FT.lime, 1.9)}</div>
              <span style={{ fontSize: 14 }}>Use camera</span>
            </button>
            <button onClick={() => galleryInputRef.current?.click()} style={{ flex: 1, height: 64, borderRadius: 18, background: FT.paper, color: FT.primaryInk, border: `1px solid ${FT.ink12}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontFamily: FT.sans, fontWeight: 600, cursor: 'pointer' }}>
              {Icon.gallery(FT.primaryInk, 1.9)}
              <span style={{ fontSize: 14 }}>From gallery</span>
            </button>
          </div>

          {/* tips */}
          <div style={{ padding: '18px 20px 0' }}>
            <div style={{ background: FT.creamDeep, borderRadius: 20, padding: '16px 18px 18px', border: `1px solid ${FT.ink06}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, background: FT.lime, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.sparkle(FT.primaryInk, 1.6)}</div>
                <div style={{ fontFamily: FT.display, fontSize: 17, fontWeight: 500, color: FT.primaryInk, letterSpacing: -0.2 }}>For the sharpest read</div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
                {['Flatten the receipt on a dark surface.', 'Keep all four corners in the frame.', 'Soft, even light — avoid harsh glare.'].map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 18, height: 18, borderRadius: 999, background: FT.primaryInk, color: FT.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1, fontFamily: FT.sans, fontSize: 10, fontWeight: 700 }}>{i + 1}</div>
                    <div style={{ fontFamily: FT.sans, fontSize: 13.5, lineHeight: 1.4, color: FT.ink }}>{t}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {scanState === STATES.INVALID && rejectInfo && (
        <RejectPopup reason={rejectInfo.reason} suggestion={rejectInfo.suggestion} imageType={rejectInfo.imageType} onClose={handleRetry} onRetry={handleRetry}/>
      )}

      <TabBar active="scan" onScan={handleCameraClick}/>
      <style>{`@keyframes scanMove { 0%,100%{top:100px} 50%{top:180px} }`}</style>
    </div>
  );
}
