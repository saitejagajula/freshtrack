import { X, AlertTriangle } from 'lucide-react';

export default function RejectPopup({ reason, suggestion, imageType, onClose, onRetry }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-[390px] bg-black/70 backdrop-blur-2xl rounded-t-3xl border-t border-white/10 p-6 pb-10">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/8 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Pull indicator */}
        <div className="w-10 h-1 bg-white/15 rounded-full mx-auto mb-6" />

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-[#ef4444]/10 border border-[#ef4444]/20 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-[#ef4444]" strokeWidth={1.5} />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-white text-center mb-2">Not a grocery bill</h2>

        {/* Reason */}
        <p className="text-sm text-white/40 text-center mb-2">
          {reason || 'This image does not appear to be a grocery receipt.'}
        </p>

        {imageType && (
          <p className="text-xs text-white/25 text-center mb-4">Detected: {imageType}</p>
        )}

        {suggestion && (
          <div className="bg-white/5 border border-white/8 rounded-xl p-3 mb-6">
            <p className="text-xs text-white/40 text-center leading-relaxed">{suggestion}</p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 bg-white/8 border border-white/12 text-white/60 rounded-[14px] font-medium text-sm transition-all duration-200 hover:bg-white/12 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={onRetry}
            className="flex-1 py-3.5 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25 text-white rounded-[14px] font-semibold text-sm transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
