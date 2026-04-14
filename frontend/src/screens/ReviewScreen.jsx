import { useState } from 'react';
import { Check, AlertTriangle, Minus, Plus, Package, Trash2, ArrowLeft, Calendar, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { saveBatch, calculateExpiryDate } from '../services/api';

export default function ReviewScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;

  const [items, setItems] = useState(
    (state?.items || []).map((item, index) => ({
      ...item,
      _key: index,
      shelf_days: item.shelf_days || 7,
      emoji: item.emoji || '🛒',
      expiry_date_override: null,
    }))
  );
  const [saving, setSaving] = useState(false);
  const [storeName, setStoreName] = useState(state?.storeName || '');
  const [purchaseDate, setPurchaseDate] = useState(
    state?.purchaseDate || new Date().toISOString().split('T')[0]
  );

  if (!state?.items || state.items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-5">
        <span className="text-5xl mb-4">📭</span>
        <p className="text-white font-medium mb-2">No items to review</p>
        <p className="text-[#6b7280] text-sm mb-6">Go back and scan a receipt first</p>
        <button
          onClick={() => navigate('/scan')}
          className="px-6 py-3 bg-[#c8f53c] text-black rounded-xl font-black"
        >
          Scan Receipt
        </button>
      </div>
    );
  }

  const updateShelfDays = (key, delta) => {
    setItems(
      items.map((item) =>
        item._key === key
          ? { ...item, shelf_days: Math.max(1, item.shelf_days + delta) }
          : item
      )
    );
  };

  const setExpiryDateOverride = (key, dateStr) => {
    setItems(
      items.map((item) => {
        if (item._key !== key) return item;
        if (!dateStr) return { ...item, expiry_date_override: null };

        // Recalculate shelf_days from purchase date to entered expiry date
        const purchase = new Date(purchaseDate);
        const expiry = new Date(dateStr);
        purchase.setHours(0, 0, 0, 0);
        expiry.setHours(0, 0, 0, 0);
        const diffDays = Math.max(1, Math.ceil((expiry - purchase) / (1000 * 60 * 60 * 24)));

        return {
          ...item,
          expiry_date_override: dateStr,
          shelf_days: diffDays,
          needs_review: false, // user confirmed by entering the date
        };
      })
    );
  };

  const removeItem = (key) => {
    setItems(items.filter((item) => item._key !== key));
  };

  const handleSave = async () => {
    if (items.length === 0) return;

    setSaving(true);
    try {
      const batchId = state.batchId || crypto.randomUUID();

      const dbItems = items.map((item) => ({
        id: crypto.randomUUID(),
        batch_id: batchId,
        name: item.name,
        brand: item.brand || null,
        emoji: item.emoji || '🛒',
        category: item.category || 'pantry',
        state: item.state || 'fresh',
        storage: item.storage || 'fridge',
        purchase_date: purchaseDate,
        expiry_date: item.expiry_date_override || calculateExpiryDate(purchaseDate, item.shelf_days),
        shelf_days: item.shelf_days,
        confidence: item.confidence || 'medium',
        needs_review: item.needs_review || false,
        status: 'active',
        notified: false,
        brand_reasoning: item.brand_reasoning || null,
      }));

      await saveBatch(
        {
          id: batchId,
          store_name: storeName.trim() || null,
          store_type: state.storeType || null,
          scan_date: new Date().toISOString(),
        },
        dbItems
      );

      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  };

  const confirmedCount = items.filter((i) => !i.needs_review).length;
  const reviewCount = items.filter((i) => i.needs_review).length;

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-36">
      {/* Header */}
      <header className="px-5 pt-14 pb-5">
        <button
          onClick={() => navigate('/scan')}
          className="flex items-center gap-1.5 text-white/25 hover:text-white transition-colors mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back</span>
        </button>
        <p className="text-[11px] text-white/25 font-bold uppercase tracking-widest mb-1">
          {storeName ? storeName : 'Receipt Scan'}
        </p>
        <h1 className="text-[32px] font-black text-white tracking-tight leading-none">
          Review Items
        </h1>
        <p className="text-white/30 text-sm mt-1.5">
          Confirm shelf life before saving to pantry
        </p>
      </header>

      {/* Store + Date fields — shown when missing from receipt */}
      {(!state?.storeName || !state?.purchaseDate) && (
        <div className="px-5 mb-5">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-[#f59e0b]/30 space-y-3">
            <p className="text-xs text-[#f59e0b] font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Some receipt info wasn't detected — fill in below
            </p>
            {!state?.storeName && (
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#404040] shrink-0" />
                <input
                  type="text"
                  placeholder="Store name (optional)"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 placeholder:text-white/20 focus:outline-none focus:border-white/30 transition-colors backdrop-blur-sm"
                />
              </div>
            )}
            {!state?.purchaseDate && (
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-[#404040] shrink-0" />
                <input
                  type="date"
                  value={purchaseDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setPurchaseDate(e.target.value || new Date().toISOString().split('T')[0])}
                  className="flex-1 bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-white/30 transition-colors backdrop-blur-sm [color-scheme:dark]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary Badges */}
      <div className="px-5 mb-5">
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
            <div className="w-5 h-5 bg-[#22c55e]/20 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-[#22c55e]" />
            </div>
            <span className="text-sm text-white font-medium">{confirmedCount} confirmed</span>
          </div>
          {reviewCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="w-5 h-5 bg-[#f59e0b]/20 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-3 h-3 text-[#f59e0b]" />
              </div>
              <span className="text-sm text-white font-medium">{reviewCount} to review</span>
            </div>
          )}
        </div>
      </div>

      {/* Items List */}
      <div className="px-5 space-y-3">
        {items.map((item) => (
          <ReviewItemCard
            key={item._key}
            item={item}
            purchaseDate={purchaseDate}
            onUpdateDays={(delta) => updateShelfDays(item._key, delta)}
            onSetExpiryDate={(dateStr) => setExpiryDateOverride(item._key, dateStr)}
            onRemove={() => removeItem(item._key)}
          />
        ))}
      </div>

      {/* Save Button */}
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent">
        <div className="max-w-[390px] mx-auto">
          <button
            onClick={handleSave}
            disabled={saving || items.length === 0}
            className="w-full py-4 bg-[#c8f53c] hover:bg-[#b8e030] disabled:opacity-40 text-black rounded-2xl font-black text-base transition-all duration-200 shadow-[0_0_30px_rgba(200,245,60,0.3)] flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Package className="w-5 h-5" />
                Save {items.length} item{items.length !== 1 ? 's' : ''} to Pantry
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReviewItemCard({ item, purchaseDate, onUpdateDays, onSetExpiryDate, onRemove }) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const isHighConfidence = item.confidence === 'high' || !item.needs_review;

  const handleToggleDatePicker = () => {
    if (showDatePicker && item.expiry_date_override) {
      // Clearing the override — revert to shelf days mode
      onSetExpiryDate(null);
    }
    setShowDatePicker(!showDatePicker);
  };

  // Min date = purchase date, so user can't pick a date before purchase
  const minDate = purchaseDate;
  // Max date = 10 years out (reasonable upper bound)
  const maxDate = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 10);
    return d.toISOString().split('T')[0];
  })();

  return (
    <div
      className={`bg-white/5 backdrop-blur-sm rounded-2xl p-4 border transition-all duration-200 ${
        isHighConfidence ? 'border-white/8' : 'border-[#f59e0b]/25'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Emoji */}
        <div className="w-12 h-12 bg-white/8 rounded-2xl flex items-center justify-center shrink-0">
          <span className="text-2xl">{item.emoji || '🛒'}</span>
        </div>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Confidence Badge */}
          {isHighConfidence ? (
            <div className="w-6 h-6 bg-[#22c55e]/20 rounded-full flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-[#22c55e]" />
            </div>
          ) : (
            <div className="w-6 h-6 bg-[#f59e0b]/20 rounded-full flex items-center justify-center shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-[#f59e0b]" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-white truncate">
              {item.name ? item.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : ''}
            </h3>
            {!isHighConfidence && (
              <span className="inline-flex items-center gap-1 text-xs text-[#f59e0b] mt-0.5">
                <AlertTriangle className="w-3 h-3" />
                Needs review
              </span>
            )}
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={onRemove}
          className="p-1.5 text-[#737373] hover:text-[#ef4444] transition-colors shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Shelf Days Editor */}
      {!showDatePicker && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <span className="text-xs text-white/30 font-medium">Shelf life</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onUpdateDays(-1)}
              className="w-8 h-8 bg-white/8 hover:bg-white/15 border border-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <div className="w-12 text-center">
              <span className="text-xl font-black text-white">{item.shelf_days}</span>
              <span className="text-[10px] text-white/25 font-medium block -mt-0.5">days</span>
            </div>
            <button
              onClick={() => onUpdateDays(1)}
              className="w-8 h-8 bg-white/8 hover:bg-white/15 border border-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Expiry Date Picker */}
      {showDatePicker && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1a1a1a]">
          <span className="text-xs text-[#6b7280]">Expiry date</span>
          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={item.expiry_date_override || ''}
            onChange={(e) => onSetExpiryDate(e.target.value || null)}
            className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-white/30 transition-colors backdrop-blur-sm [color-scheme:dark]"
          />
        </div>
      )}

      {/* Toggle between shelf days and expiry date */}
      <div className="mt-2 flex justify-end">
        <button
          onClick={handleToggleDatePicker}
          className="flex items-center gap-1 text-xs text-[#6b7280] hover:text-[#22c55e] transition-colors"
        >
          <Calendar className="w-3 h-3" />
          {showDatePicker
            ? item.expiry_date_override
              ? `${item.shelf_days}d — clear date`
              : 'Use shelf days'
            : 'Set expiry date from label'}
        </button>
      </div>

      {/* Confirmation when date is set */}
      {item.expiry_date_override && (
        <div className="mt-1 flex items-center gap-1.5 px-2 py-1 bg-[#22c55e]/10 rounded-lg">
          <Check className="w-3 h-3 text-[#22c55e] shrink-0" />
          <span className="text-xs text-[#22c55e]">
            Expires {new Date(item.expiry_date_override + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · {item.shelf_days}d shelf life
          </span>
        </div>
      )}
    </div>
  );
}
