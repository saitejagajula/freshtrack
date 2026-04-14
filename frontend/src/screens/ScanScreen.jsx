import { useState, useRef } from 'react';
import { Camera, ImageIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { Camera as CapCamera } from '@capacitor/camera';
import { validateImage, extractItems, fileToBase64, checkDuplicate } from '../services/api';
import RejectPopup from '../components/RejectPopup';
import BottomNav from '../components/BottomNav';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=90';

const STATES = {
  IDLE: 'idle',
  VALIDATING: 'validating',
  EXTRACTING: 'extracting',
  INVALID: 'invalid',
  DUPLICATE: 'duplicate',
  ERROR: 'error',
};

const TIPS = [
  { emoji: '💡', text: 'Place receipt on a flat surface' },
  { emoji: '🔦', text: 'Good lighting improves accuracy' },
  { emoji: '📐', text: 'Keep the full receipt in frame' },
];

export default function ScanScreen() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [scanState, setScanState] = useState(STATES.IDLE);
  const [rejectInfo, setRejectInfo] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const processFile = async (file) => {
    if (!file) return;

    console.log('[Scan] File selected:', { name: file.name, size: file.size, type: file.type });

    try {
      setScanState(STATES.VALIDATING);
      const base64 = await fileToBase64(file);

      console.log('[Scan] Base64 header (first 100 chars):', base64.substring(0, 100));

      const validation = await validateImage(base64);
      console.log('[Scan] /api/validate response:', validation);

      if (!validation.is_bill) {
        setRejectInfo({
          reason: validation.reason,
          suggestion: validation.suggestion,
          imageType: validation.image_type,
        });
        setScanState(STATES.INVALID);
        return;
      }

      setScanState(STATES.EXTRACTING);
      const extraction = await extractItems(base64);
      console.log('[Scan] /api/extract response:', extraction);

      if (!extraction.valid) {
        setErrorMessage(extraction.error || 'Could not extract items from this image.');
        setScanState(STATES.ERROR);
        return;
      }

      if (extraction.store_name && extraction.purchase_date && extraction.items?.length) {
        const itemNames = extraction.items.map((i) => i.name);
        const { exists } = await checkDuplicate(extraction.store_name, extraction.purchase_date, itemNames);
        if (exists) {
          setScanState(STATES.DUPLICATE);
          return;
        }
      }

      navigate('/review', {
        state: {
          items: extraction.items,
          storeName: extraction.store_name,
          storeType: extraction.store_type,
          purchaseDate: extraction.purchase_date,
          batchId: crypto.randomUUID(),
        },
      });
    } catch (err) {
      console.error('[Scan] Error:', err.message, err.stack);
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
      setScanState(STATES.ERROR);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  // On native Android/iOS: use Capacitor Camera plugin for real camera access.
  // On web (browser dev): fall back to hidden file input.
  const handleCameraClick = async () => {
    if (!Capacitor.isNativePlatform()) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const photo = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: 'dataUrl',
        source: 'camera',
      });
      if (photo.dataUrl) {
        await processBase64(photo.dataUrl);
      }
    } catch {
      // User cancelled or permission denied — do nothing
    }
  };

  // Processes a base64 data URL directly (used by native camera path).
  const processBase64 = async (base64) => {
    try {
      setScanState(STATES.VALIDATING);
      const validation = await validateImage(base64);
      if (!validation.is_bill) {
        setRejectInfo({
          reason: validation.reason,
          suggestion: validation.suggestion,
          imageType: validation.image_type,
        });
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
        const { exists } = await checkDuplicate(extraction.store_name, extraction.purchase_date, extraction.items.map((i) => i.name));
        if (exists) { setScanState(STATES.DUPLICATE); return; }
      }
      navigate('/review', {
        state: {
          items: extraction.items,
          storeName: extraction.store_name,
          storeType: extraction.store_type,
          purchaseDate: extraction.purchase_date,
          batchId: crypto.randomUUID(),
        },
      });
    } catch (err) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
      setScanState(STATES.ERROR);
    }
  };

  const handleRetry = () => {
    setRejectInfo(null);
    setErrorMessage('');
    setScanState(STATES.IDLE);
  };

  const isLoading = scanState === STATES.VALIDATING || scanState === STATES.EXTRACTING;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Hero section */}
      <div className="relative h-[320px] shrink-0">
        <img
          src={HERO_IMAGE}
          alt="Grocery store"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-[#0a0a0a]" />

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 px-5 pt-14">
          <p className="text-[#c8f53c] text-[11px] font-bold uppercase tracking-widest mb-1">
            Add Items
          </p>
          <h1 className="text-[36px] font-black text-white leading-tight tracking-tight">
            Scan Your<br />
            <span className="text-[#c8f53c]">Receipt</span>
          </h1>
          <p className="text-white/50 text-sm mt-1.5">
            AI reads every item instantly
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 px-5 -mt-4">
        {scanState === STATES.DUPLICATE ? (
          <div className="flex flex-col items-center text-center py-10">
            <div className="w-20 h-20 rounded-2xl bg-[#c8f53c]/10 border border-[#c8f53c]/30 flex items-center justify-center mb-5">
              <span className="text-4xl">🧾</span>
            </div>
            <p className="text-white font-black text-xl mb-2">Already scanned</p>
            <p className="text-[#6b7280] text-sm mb-8">
              This receipt has already been added to your pantry.
            </p>
            <div className="flex flex-col gap-3 w-full max-w-[260px]">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3.5 bg-[#c8f53c] hover:bg-[#b8e030] text-black rounded-xl font-black transition-all duration-200"
              >
                Go to Dashboard
              </button>
              <button
                onClick={handleRetry}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 text-white/60 rounded-xl font-semibold transition-all duration-200"
              >
                Scan Another
              </button>
            </div>
          </div>
        ) : scanState === STATES.ERROR ? (
          <div className="flex flex-col items-center text-center py-10">
            <div className="w-20 h-20 rounded-2xl bg-[#ef4444]/10 border border-[#ef4444]/30 flex items-center justify-center mb-5">
              <span className="text-4xl">⚠️</span>
            </div>
            <p className="text-white font-black text-xl mb-2">Something went wrong</p>
            <p className="text-[#6b7280] text-sm mb-8">{errorMessage}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-3.5 bg-[#c8f53c] hover:bg-[#b8e030] text-black rounded-xl font-black transition-all duration-200"
            >
              Try Again
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center text-center py-10">
            {/* Loading with food image */}
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden mb-5">
              <img
                src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80"
                alt="scanning"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#c8f53c] border-t-transparent rounded-full animate-spin" />
              </div>
            </div>
            <p className="text-white font-black text-xl mb-2">
              {scanState === STATES.VALIDATING ? 'Checking image...' : 'Extracting items...'}
            </p>
            <p className="text-[#6b7280] text-sm">
              {scanState === STATES.VALIDATING
                ? 'Verifying this is a grocery bill'
                : 'Reading all items from your receipt'}
            </p>
          </div>
        ) : (
          <>
            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={handleCameraClick}
                className="relative overflow-hidden rounded-2xl h-[140px] group"
              >
                <img
                  src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=400&q=80"
                  alt="camera"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-[#c8f53c] flex items-center justify-center shadow-[0_0_20px_rgba(200,245,60,0.5)]">
                    <Camera className="w-6 h-6 text-black" />
                  </div>
                  <span className="text-white font-black text-sm">Camera</span>
                </div>
              </button>

              <button
                onClick={() => galleryInputRef.current?.click()}
                className="relative overflow-hidden rounded-2xl h-[140px] group"
              >
                <img
                  src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&q=80"
                  alt="gallery"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-white font-black text-sm">Gallery</span>
                </div>
              </button>
            </div>

            {/* Tips */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/8">
              <p className="text-[11px] text-white/30 font-bold uppercase tracking-widest mb-3">
                Tips for best results
              </p>
              <div className="space-y-2">
                {TIPS.map((tip, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-base">{tip.emoji}</span>
                    <p className="text-[#a3a3a3] text-sm">{tip.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Reject Popup */}
      {scanState === STATES.INVALID && rejectInfo && (
        <RejectPopup
          reason={rejectInfo.reason}
          suggestion={rejectInfo.suggestion}
          imageType={rejectInfo.imageType}
          onClose={handleRetry}
          onRetry={handleRetry}
        />
      )}

      <BottomNav />
    </div>
  );
}
