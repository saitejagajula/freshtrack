import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItems } from '../hooks/useItems';
import { updateItemState, markItemUsed, deleteItem } from '../services/api';
import RecipeScreen from '../components/RecipeScreen';
import { FT, Icon, CatGlyph, TabBar, FreshDot } from '../ds.jsx';

const CAT_META = {
  all:      { label: 'All Items',  glyph: CatGlyph.produce,  tint: '#E9EFDA' },
  produce:  { label: 'Produce',   glyph: CatGlyph.produce,  tint: '#E9EFDA' },
  dairy:    { label: 'Dairy',     glyph: CatGlyph.dairy,    tint: '#F0EADB' },
  meat:     { label: 'Meat',      glyph: CatGlyph.meat,     tint: '#F1DCD4' },
  snacks:   { label: 'Snacks',    glyph: CatGlyph.snacks,   tint: '#F5E6C4' },
  pantry:   { label: 'Pantry',    glyph: CatGlyph.pantry,   tint: '#E4E8D8' },
  medicine: { label: 'Medicine',  glyph: CatGlyph.medicine, tint: '#E3DFD0' },
};

function filterByCategory(items, key) {
  if (key === 'all') return items;
  if (key === 'medicine') return items.filter(i => i.category === 'medicine' || i.category === 'health');
  if (key === 'snacks') return items.filter(i => i.category === 'snacks' || i.category === 'pantry');
  return items.filter(i => i.category === key);
}

function freshnessState(item) {
  if (item.freshness === 'urgent') return 'danger';
  if (item.freshness === 'soon') return 'warn';
  return 'fresh';
}

function barColor(state) {
  if (state === 'danger') return FT.danger;
  if (state === 'warn') return FT.warn;
  return FT.fresh;
}

export default function CategoryScreen() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { items, loading, reload, optimisticRemove, optimisticUpdate } = useItems();
  const [recipeItems, setRecipeItems] = useState(null);

  const meta = CAT_META[key] || CAT_META.all;
  const categoryItems = filterByCategory(items, key).sort((a, b) => a.days_left - b.days_left);

  const freshCount  = categoryItems.filter(i => i.freshness === 'fresh').length;
  const soonCount   = categoryItems.filter(i => i.freshness === 'soon').length;
  const urgentCount = categoryItems.filter(i => i.freshness === 'urgent').length;

  const handleStateChange = async (id, newState, newShelfDays) => {
    const today = new Date().toISOString().split('T')[0];
    const { calculateExpiryDate } = await import('../services/db');
    optimisticUpdate(id, { state: newState, shelf_days: newShelfDays, expiry_date: calculateExpiryDate(today, newShelfDays) });
    try { await updateItemState(id, newState, newShelfDays); } catch { reload(true); }
  };

  const handleMarkUsed = async (id) => {
    optimisticRemove(id);
    try { await markItemUsed(id); } catch { reload(true); }
  };

  const handleDelete = async (id) => {
    optimisticRemove(id);
    try { await deleteItem(id); } catch { reload(true); }
  };

  if (recipeItems) return <RecipeScreen items={recipeItems} onClose={() => setRecipeItems(null)} />;

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, paddingBottom: 100 }}>

      {/* header */}
      <div style={{ padding: '58px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/dashboard')} style={{ width: 40, height: 40, borderRadius: 12, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.back(FT.primaryInk)}
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.filter(FT.primaryInk, 1.6)}</div>
        </div>
      </div>

      {/* title + count */}
      <div style={{ padding: '14px 24px 0', display: 'flex', alignItems: 'flex-end', gap: 14 }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, background: meta.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {meta.glyph(32, FT.primaryInk)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: FT.ink50 }}>Shelf</div>
          <div style={{ fontFamily: FT.display, fontSize: 32, fontWeight: 400, letterSpacing: -0.8, color: FT.primaryInk, lineHeight: 1 }}>{meta.label}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: FT.display, fontSize: 30, color: FT.primaryInk, letterSpacing: -1, lineHeight: 1 }}>{categoryItems.length}</div>
          <div style={{ fontFamily: FT.sans, fontSize: 11, color: FT.ink50, fontWeight: 500, marginTop: 1 }}>items</div>
        </div>
      </div>

      {/* stats strip */}
      <div style={{ margin: '18px 20px 0', borderRadius: 18, background: FT.paper, border: `1px solid ${FT.ink06}`, display: 'flex', padding: '12px 0' }}>
        {[
          { n: freshCount,  l: 'Fresh',  c: FT.fresh },
          { n: soonCount,   l: 'Soon',   c: FT.warn },
          { n: urgentCount, l: 'Urgent', c: FT.danger },
        ].map((s, i) => (
          <div key={i} style={{ flex: 1, padding: '0 10px', borderLeft: i ? `1px solid ${FT.hair}` : 'none', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
              <span style={{ width: 7, height: 7, borderRadius: 999, background: s.c, flexShrink: 0 }}/>
              <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 600, color: FT.ink70, textTransform: 'uppercase', letterSpacing: 0.3 }}>{s.l}</div>
            </div>
            <div style={{ fontFamily: FT.display, fontSize: 24, color: FT.primaryInk, letterSpacing: -0.6, marginTop: 3 }}>{s.n}</div>
          </div>
        ))}
      </div>

      {/* items list */}
      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ width: 28, height: 28, border: `2px solid ${FT.lime}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }}/>
          </div>
        )}

        {!loading && categoryItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px' }}>
            <div style={{ fontFamily: FT.display, fontSize: 26, color: FT.primaryInk, letterSpacing: -0.4, marginBottom: 8 }}>No items yet</div>
            <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, marginBottom: 24 }}>Scan a receipt to add items here</div>
            <button onClick={() => navigate('/scan')} style={{ height: 50, padding: '0 24px', borderRadius: 14, background: FT.primaryInk, color: FT.cream, border: 'none', fontFamily: FT.sans, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              Scan Receipt
            </button>
          </div>
        )}

        {!loading && categoryItems.map(item => {
          const state = freshnessState(item);
          const bc = barColor(state);
          const pct = Math.min(100, Math.max(5, item.days_left / (item.shelf_days || 7) * 100));
          return (
            <div key={item.id} style={{ background: FT.paper, borderRadius: 18, border: `1px solid ${FT.ink06}`, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: meta.tint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FT.display, fontWeight: 500, fontSize: 19, color: FT.primaryInk, flexShrink: 0 }}>
                {item.name?.[0]?.toUpperCase()}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: FT.sans, fontSize: 14.5, fontWeight: 600, color: FT.primaryInk, letterSpacing: -0.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <FreshDot state={state} size={7}/>
                  <span style={{ fontFamily: FT.sans, fontSize: 12, color: bc, fontWeight: 600 }}>{item.days_left}d left</span>
                  <span style={{ width: 3, height: 3, borderRadius: 999, background: FT.ink30 }}/>
                  <span style={{ fontFamily: FT.sans, fontSize: 12, color: FT.ink50 }}>{item.category}</span>
                </div>
                <div style={{ marginTop: 8, height: 5, borderRadius: 999, background: FT.ink06, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: bc, borderRadius: 999 }}/>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button onClick={() => handleMarkUsed(item.id)} style={{ width: 30, height: 30, borderRadius: 9, background: FT.lime, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {Icon.check(FT.primaryInk, 2.2)}
                </button>
                <button onClick={() => handleDelete(item.id)} style={{ width: 30, height: 30, borderRadius: 9, background: 'transparent', border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {Icon.trash(FT.ink70, 1.6)}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <TabBar active="items" onScan={() => navigate('/scan')}/>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
