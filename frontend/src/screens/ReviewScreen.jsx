import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { saveBatch, calculateExpiryDate } from '../services/api';
import { FT, Icon, FreshDot } from '../ds.jsx';

export default function ReviewScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;

  const [items, setItems] = useState(
    (state?.items || []).map((item, index) => ({
      ...item, _key: index, shelf_days: item.shelf_days || 7, expiry_date_override: null,
    }))
  );
  const [saving, setSaving] = useState(false);
  const [storeName, setStoreName] = useState(state?.storeName || '');
  const [purchaseDate, setPurchaseDate] = useState(state?.purchaseDate || new Date().toISOString().split('T')[0]);

  if (!state?.items || state.items.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
        <div style={{ fontFamily: FT.display, fontSize: 28, color: FT.primaryInk, letterSpacing: -0.6, marginBottom: 8 }}>No items to review</div>
        <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, marginBottom: 24 }}>Go back and scan a receipt first</div>
        <button onClick={() => navigate('/scan')} style={{ height: 50, padding: '0 24px', borderRadius: 14, background: FT.primaryInk, color: FT.cream, border: 'none', fontFamily: FT.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
          Scan Receipt
        </button>
      </div>
    );
  }

  const updateShelfDays = (key, delta) =>
    setItems(items.map(item => item._key === key ? { ...item, shelf_days: Math.max(1, item.shelf_days + delta) } : item));

  const setExpiryDateOverride = (key, dateStr) =>
    setItems(items.map(item => {
      if (item._key !== key) return item;
      if (!dateStr) return { ...item, expiry_date_override: null };
      const purchase = new Date(purchaseDate); const expiry = new Date(dateStr);
      purchase.setHours(0,0,0,0); expiry.setHours(0,0,0,0);
      const diffDays = Math.max(1, Math.ceil((expiry - purchase) / 86400000));
      return { ...item, expiry_date_override: dateStr, shelf_days: diffDays, needs_review: false };
    }));

  const removeItem = (key) => setItems(items.filter(item => item._key !== key));

  const handleSave = async () => {
    if (items.length === 0) return;
    setSaving(true);
    try {
      const batchId = state.batchId || crypto.randomUUID();
      const dbItems = items.map(item => ({
        id: crypto.randomUUID(), batch_id: batchId, name: item.name, brand: item.brand || null,
        emoji: item.emoji || '🛒', category: item.category || 'pantry', state: item.state || 'fresh',
        storage: item.storage || 'fridge', purchase_date: purchaseDate,
        expiry_date: item.expiry_date_override || calculateExpiryDate(purchaseDate, item.shelf_days),
        shelf_days: item.shelf_days, confidence: item.confidence || 'medium',
        needs_review: item.needs_review || false, status: 'active', notified: false,
        brand_reasoning: item.brand_reasoning || null,
      }));
      await saveBatch({ id: batchId, store_name: storeName.trim() || null, store_type: state.storeType || null, scan_date: new Date().toISOString() }, dbItems);
      navigate('/dashboard');
    } catch (err) { console.error('Failed to save:', err); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: FT.cream, display: 'flex', flexDirection: 'column' }}>

      {/* header */}
      <div style={{ padding: '58px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/scan')} style={{ width: 40, height: 40, borderRadius: 12, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.back(FT.primaryInk)}
        </button>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 12px', borderRadius: 999, background: 'rgba(200,230,107,0.24)', fontFamily: FT.sans, fontSize: 12, fontWeight: 600, color: FT.primary }}>
          {Icon.sparkle(FT.primary, 1.5)} Scanned
        </div>
        <div style={{ width: 40 }}/>
      </div>

      {/* store meta */}
      <div style={{ padding: '18px 24px 0' }}>
        <div style={{ fontFamily: FT.sans, fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: FT.ink50 }}>Review &amp; save</div>
        <div style={{ marginTop: 4, fontFamily: FT.display, fontSize: 28, fontWeight: 400, letterSpacing: -0.6, color: FT.primaryInk }}>
          {storeName || <span style={{ fontStyle: 'italic', fontWeight: 300 }}>Receipt</span>}
        </div>
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FT.sans, fontSize: 13, color: FT.ink70 }}>
          <span>{new Date(purchaseDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          <span style={{ width: 3, height: 3, borderRadius: 999, background: FT.ink30 }}/>
          <span>{items.length} items</span>
        </div>
      </div>

      {/* missing info fields */}
      {(!state?.storeName || !state?.purchaseDate) && (
        <div style={{ margin: '16px 20px 0', padding: '14px', borderRadius: 16, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontFamily: FT.sans, fontSize: 12, fontWeight: 600, color: FT.warn }}>Some info wasn't detected — fill in below</div>
          {!state?.storeName && (
            <input type="text" placeholder="Store name (optional)" value={storeName} onChange={e => setStoreName(e.target.value)}
              style={{ height: 44, borderRadius: 10, border: `1px solid ${FT.ink12}`, background: FT.cream, padding: '0 12px', fontFamily: FT.sans, fontSize: 14, color: FT.ink, outline: 'none' }}/>
          )}
          {!state?.purchaseDate && (
            <input type="date" value={purchaseDate} max={new Date().toISOString().split('T')[0]} onChange={e => setPurchaseDate(e.target.value || new Date().toISOString().split('T')[0])}
              style={{ height: 44, borderRadius: 10, border: `1px solid ${FT.ink12}`, background: FT.cream, padding: '0 12px', fontFamily: FT.sans, fontSize: 14, color: FT.ink, outline: 'none' }}/>
          )}
        </div>
      )}

      {/* items list */}
      <div style={{ flex: 1, padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ background: FT.paper, borderRadius: 22, border: `1px solid ${FT.ink06}`, overflow: 'hidden' }}>
          {items.map((item, i) => (
            <ReviewItemCard
              key={item._key} item={item} purchaseDate={purchaseDate}
              isLast={i === items.length - 1}
              onUpdateDays={delta => updateShelfDays(item._key, delta)}
              onSetExpiryDate={dateStr => setExpiryDateOverride(item._key, dateStr)}
              onRemove={() => removeItem(item._key)}
            />
          ))}
        </div>
      </div>

      {/* save CTA */}
      <div style={{ padding: '14px 20px 36px', background: FT.cream }}>
        <button onClick={handleSave} disabled={saving || items.length === 0} style={{
          width: '100%', height: 60, borderRadius: 16, background: FT.primaryInk, color: FT.cream, border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          fontFamily: FT.sans, fontSize: 16, fontWeight: 600, letterSpacing: -0.1,
          boxShadow: '0 10px 24px rgba(10,31,23,0.22)', cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.7 : 1,
        }}>
          {saving
            ? <div style={{ width: 20, height: 20, border: `2px solid ${FT.lime}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/>
            : <><span style={{ color: FT.lime }}>{Icon.check(FT.lime, 2.4)}</span> Save all {items.length} items</>
          }
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ReviewItemCard({ item, purchaseDate, isLast, onUpdateDays, onSetExpiryDate, onRemove }) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const maxDate = (() => { const d = new Date(); d.setFullYear(d.getFullYear() + 10); return d.toISOString().split('T')[0]; })();

  const tintColors = ['#E9EFDA','#F0EADB','#F1DCD4','#F5E6C4','#E4E8D8','#E3DFD0'];
  const tint = tintColors[item._key % tintColors.length];

  return (
    <div style={{ padding: '14px 14px', borderBottom: isLast ? 'none' : `1px solid ${FT.hair}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: 11, background: tint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FT.display, fontWeight: 500, fontSize: 18, color: FT.primaryInk }}>
          {item.name?.[0]?.toUpperCase() || '?'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: FT.sans, fontSize: 14.5, fontWeight: 600, color: FT.primaryInk, letterSpacing: -0.1 }}>
            {item.name ? item.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : ''}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            <span style={{ fontFamily: FT.sans, fontSize: 12, color: FT.ink70 }}>{item.category}</span>
            <span style={{ width: 3, height: 3, borderRadius: 999, background: FT.ink30 }}/>
            <FreshDot state={item.needs_review ? 'warn' : 'fresh'} size={7}/>
            <span style={{ fontFamily: FT.sans, fontSize: 12, color: FT.ink70 }}>{item.shelf_days}d shelf life</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* shelf days stepper */}
          <button onClick={() => onUpdateDays(-1)} disabled={item.shelf_days <= 1} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${FT.ink12}`, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: item.shelf_days <= 1 ? 'default' : 'pointer', color: item.shelf_days <= 1 ? FT.ink30 : FT.primaryInk, fontSize: 16, fontWeight: 600 }}>−</button>
          <span style={{ fontFamily: FT.display, fontSize: 20, fontWeight: 500, color: FT.primaryInk, minWidth: 24, textAlign: 'center' }}>{item.shelf_days}</span>
          <button onClick={() => onUpdateDays(1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${FT.ink12}`, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: FT.primaryInk, fontSize: 16, fontWeight: 600 }}>+</button>
          <button onClick={onRemove} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${FT.ink12}`, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            {Icon.close(FT.ink70, 1.8)}
          </button>
        </div>
      </div>

      {/* expiry date override */}
      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={() => setShowDatePicker(!showDatePicker)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: FT.sans, fontSize: 12, color: FT.ink50, display: 'flex', alignItems: 'center', gap: 4 }}>
          📅 {showDatePicker ? 'Hide date' : 'Set expiry date from label'}
        </button>
      </div>
      {showDatePicker && (
        <input type="date" min={purchaseDate} max={maxDate} value={item.expiry_date_override || ''} onChange={e => onSetExpiryDate(e.target.value || null)}
          style={{ marginTop: 8, width: '100%', height: 40, borderRadius: 10, border: `1px solid ${FT.ink12}`, background: FT.creamDeep, padding: '0 12px', fontFamily: FT.sans, fontSize: 14, color: FT.ink, outline: 'none' }}/>
      )}
      {item.expiry_date_override && (
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', background: 'rgba(62,139,90,0.1)', borderRadius: 8 }}>
          {Icon.check(FT.fresh, 2)}
          <span style={{ fontFamily: FT.sans, fontSize: 12, color: FT.fresh }}>Expires {new Date(item.expiry_date_override + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {item.shelf_days}d</span>
        </div>
      )}
    </div>
  );
}
