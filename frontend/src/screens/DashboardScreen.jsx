import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../hooks/useItems';
import { FT, Icon, CatGlyph, TabBar } from '../ds.jsx';
import RecipeScreen from '../components/RecipeScreen';
import MenuScreen from '../screens/MenuScreen';

const CATS = [
  { key: 'all',      name: 'All Items',  glyph: () => <span style={{fontSize:24}}>🧺</span>, tint: '#E9EFDA' },
  { key: 'produce',  name: 'Produce',    glyph: CatGlyph.produce,  tint: '#E9EFDA' },
  { key: 'dairy',    name: 'Dairy',      glyph: CatGlyph.dairy,    tint: '#F0EADB' },
  { key: 'meat',     name: 'Meat',       glyph: CatGlyph.meat,     tint: '#F1DCD4' },
  { key: 'snacks',   name: 'Snacks',     glyph: CatGlyph.snacks,   tint: '#F5E6C4' },
  { key: 'pantry',   name: 'Pantry',     glyph: CatGlyph.pantry,   tint: '#E4E8D8' },
  { key: 'medicine', name: 'Medicine',   glyph: CatGlyph.medicine, tint: '#E3DFD0' },
];

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, loading } = useItems();
  const [showRecipe, setShowRecipe] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there';

  const urgent  = items.filter(i => i.freshness === 'urgent');
  const soon    = items.filter(i => i.freshness === 'soon');
  const fresh   = items.filter(i => i.freshness === 'fresh');
  const expiringItems = [...urgent, ...soon];

  const heroCount = urgent.length + soon.length || items.length;
  const heroLabel = urgent.length > 0 ? 'Use today' : soon.length > 0 ? 'Use soon' : 'All fresh';
  const heroColor = urgent.length > 0 ? FT.tomato : soon.length > 0 ? FT.lime : FT.fresh;
  const heroText  = urgent.length > 0
    ? 'expire in the next 24 hours. Check them now.'
    : soon.length > 0
    ? 'expire within the next 3 days. A few recipe ideas are waiting.'
    : 'Nothing expiring soon. Your pantry is in great shape.';

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const catCount = (key) => {
    if (key === 'all') return items.length;
    return items.filter(i => i.category === key || (key === 'medicine' && i.category === 'health')).length;
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: FT.cream, position: 'relative', paddingBottom: 100 }}>

      {/* header */}
      <div style={{ padding: '62px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: FT.sans, fontSize: 13, color: FT.ink50, fontWeight: 500, letterSpacing: 0.2 }}>{today}</div>
          <div style={{ fontFamily: FT.display, fontSize: 30, lineHeight: 1.05, color: FT.primaryInk, fontWeight: 400, letterSpacing: -0.6, marginTop: 2 }}>
            Morning, <span style={{ fontStyle: 'italic', fontWeight: 300 }}>{firstName}</span>
          </div>
        </div>
        <button onClick={() => setShowMenu(true)} style={{
          width: 44, height: 44, borderRadius: 14, background: FT.paper,
          border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', position: 'relative',
        }}>
          {Icon.menu(FT.primaryInk)}
          {expiringItems.length > 0 && (
            <div style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 999, background: FT.tomato, border: `1.5px solid ${FT.paper}` }}/>
          )}
        </button>
      </div>

      {/* hero card */}
      <div style={{ padding: '22px 20px 0' }}>
        <div style={{
          borderRadius: 26, background: FT.primaryInk, color: FT.cream,
          padding: '22px 22px 20px', position: 'relative', overflow: 'hidden',
          boxShadow: '0 12px 28px rgba(10,31,23,0.18)',
        }}>
          <div style={{ position: 'absolute', right: -70, top: -60, width: 200, height: 200, borderRadius: 999, background: heroColor, opacity: .12 }}/>
          <div style={{ position: 'absolute', right: 18, bottom: -40, width: 120, height: 120, borderRadius: 999, background: FT.tomato, opacity: .18 }}/>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FT.sans, fontSize: 12, fontWeight: 600, color: heroColor, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: heroColor, boxShadow: `0 0 0 4px ${heroColor}40` }}/>
            {heroLabel}
          </div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <div style={{ fontFamily: FT.display, fontSize: 66, fontWeight: 400, letterSpacing: -2, lineHeight: 1 }}>{loading ? '—' : heroCount}</div>
            <div style={{ fontFamily: FT.display, fontSize: 20, fontStyle: 'italic', fontWeight: 300, color: 'rgba(245,241,232,0.8)' }}>items</div>
          </div>
          <div style={{ fontFamily: FT.sans, fontSize: 14, lineHeight: 1.45, color: 'rgba(245,241,232,0.75)', maxWidth: 240, marginTop: 6 }}>
            {loading ? 'Loading your pantry...' : heroText}
          </div>

          {expiringItems.length > 0 && (
            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center' }}>
              {expiringItems.slice(0, 4).map((item, i) => (
                <div key={item.id} style={{
                  width: 34, height: 34, borderRadius: 999,
                  background: i % 2 === 0 ? FT.tomato : FT.butter,
                  marginLeft: i ? -8 : 0, border: `2px solid ${FT.primaryInk}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: FT.display, fontWeight: 500, fontSize: 14, color: FT.primaryInk,
                }}>{item.name?.[0]?.toUpperCase()}</div>
              ))}
              {expiringItems.length > 4 && (
                <div style={{ marginLeft: -8, width: 34, height: 34, borderRadius: 999, background: 'rgba(245,241,232,0.12)', border: `2px solid ${FT.primaryInk}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FT.sans, fontSize: 11, fontWeight: 600, color: FT.cream }}>
                  +{expiringItems.length - 4}
                </div>
              )}
              <div style={{ flex: 1 }}/>
              <button onClick={() => setShowRecipe(true)} style={{
                height: 36, padding: '0 14px', borderRadius: 999, background: FT.lime, color: FT.primaryInk,
                border: 'none', display: 'flex', alignItems: 'center', gap: 6,
                fontFamily: FT.sans, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
                Recipes {Icon.arrow(FT.primaryInk, 2)}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* stats row */}
      <div style={{ padding: '16px 20px 0', display: 'flex', gap: 10 }}>
        {[
          { n: items.length, label: 'Total items', dot: null },
          { n: soon.length + urgent.length, label: 'Expiring soon', dot: FT.warn },
          { n: fresh.length, label: 'Fresh', dot: FT.fresh },
        ].map((s, i) => (
          <div key={i} style={{ flex: 1, background: FT.paper, border: `1px solid ${FT.ink06}`, borderRadius: 18, padding: '14px 14px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {s.dot && <span style={{ width: 7, height: 7, borderRadius: 999, background: s.dot }}/>}
              <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 600, color: FT.ink70, letterSpacing: 0.2, textTransform: 'uppercase' }}>{s.label}</div>
            </div>
            <div style={{ fontFamily: FT.display, fontSize: 32, fontWeight: 400, color: FT.primaryInk, letterSpacing: -1, lineHeight: 1.1, marginTop: 4 }}>{s.n}</div>
          </div>
        ))}
      </div>

      {/* categories */}
      <div style={{ padding: '24px 24px 12px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: FT.ink50 }}>Shelves</div>
          <div style={{ fontFamily: FT.display, fontSize: 22, fontWeight: 400, letterSpacing: -0.4, color: FT.primaryInk, marginTop: 2 }}>Browse by category</div>
        </div>
      </div>

      <div style={{ padding: '0 20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        {CATS.map(c => (
          <button key={c.key} onClick={() => navigate(`/category/${c.key}`)} style={{
            background: FT.paper, borderRadius: 18, padding: '14px 12px 12px',
            border: `1px solid ${FT.ink06}`, position: 'relative', overflow: 'hidden',
            aspectRatio: '1/1.05', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            cursor: 'pointer', textAlign: 'left',
          }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: c.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {c.glyph(26, FT.primaryInk)}
            </div>
            <div>
              <div style={{ fontFamily: FT.sans, fontSize: 14, fontWeight: 600, color: FT.primaryInk, letterSpacing: -0.1 }}>{c.name}</div>
              <div style={{ fontFamily: FT.sans, fontSize: 12, color: FT.ink50, marginTop: 2 }}>{catCount(c.key)} items</div>
            </div>
          </button>
        ))}
      </div>

      <TabBar active="home" onScan={() => navigate('/scan')} />

      {showRecipe && <RecipeScreen items={expiringItems} onClose={() => setShowRecipe(false)} />}
      {showMenu && <MenuScreen isOpen={showMenu} onClose={() => setShowMenu(false)} />}
    </div>
  );
}
