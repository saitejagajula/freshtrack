import { useState, useEffect } from 'react';
import { Menu, Leaf, ArrowRight, ChevronRight, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useItems } from '../hooks/useItems';
import BottomNav from '../components/BottomNav';
import MenuScreen from './MenuScreen';

const CATEGORIES = [
  { key: 'produce', label: 'Produce', emoji: '🥦', image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=90', color: '#22c55e' },
  { key: 'dairy',   label: 'Dairy',   emoji: '🥛', image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=400&q=90', color: '#60a5fa' },
  { key: 'meat',    label: 'Meat',    emoji: '🥩', image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=400&q=90', color: '#f87171' },
  { key: 'snacks',  label: 'Pantry',  emoji: '🛍️', image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=400&q=90', color: '#fb923c' },
  { key: 'medicine',label: 'Medicine',emoji: '💊', image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=400&q=90', color: '#f472b6' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function DaysBadge({ daysLeft, color }) {
  const label = daysLeft <= 0 ? 'Expired' : daysLeft === 1 ? 'Today' : `${daysLeft}d`;
  return (
    <span
      className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 tabular-nums"
      style={{ color, backgroundColor: `${color}20` }}
    >
      {label}
    </span>
  );
}

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { items, loading } = useItems();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    );
  }, []);

  const stats = {
    fresh:  items.filter((i) => i.freshness === 'fresh').length,
    soon:   items.filter((i) => i.freshness === 'soon').length,
    urgent: items.filter((i) => i.freshness === 'urgent').length,
    total:  items.length,
  };

  const urgentItems = items.filter((i) => i.freshness === 'urgent');
  const soonItems   = items.filter((i) => i.freshness === 'soon');

  function countByCategory(key) {
    if (key === 'medicine') return items.filter((i) => i.category === 'medicine' || i.category === 'health').length;
    if (key === 'snacks')   return items.filter((i) => i.category === 'snacks' || i.category === 'pantry').length;
    return items.filter((i) => i.category === key).length;
  }

  const hasUrgent = stats.urgent > 0;
  const hasSoon   = stats.soon > 0;

  // Pick which items to show in the hero
  const heroItems  = hasUrgent ? urgentItems : soonItems;
  const heroColor  = hasUrgent ? '#ef4444' : hasSoon ? '#f59e0b' : '#22c55e';
  const heroCount  = hasUrgent ? stats.urgent : hasSoon ? stats.soon : stats.fresh;
  const heroLabel  = hasUrgent ? 'Needs attention' : hasSoon ? 'Use soon' : 'All looking good';
  const heroSub    = hasUrgent
    ? `${stats.urgent} item${stats.urgent !== 1 ? 's' : ''} expiring urgently`
    : hasSoon
    ? `${stats.soon} item${stats.soon !== 1 ? 's' : ''} expiring soon`
    : `${stats.fresh} items are fresh`;

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-36">
      <MenuScreen isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* ── HEADER ─────────────────────────────────────────────── */}
      <header className="px-5 pt-12 pb-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#c8f53c] rounded-[10px] flex items-center justify-center shadow-[0_2px_8px_rgba(200,245,60,0.35)]">
              <Leaf className="w-[17px] h-[17px] text-black" strokeWidth={2.5} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/20">
              {today || '\u00A0'}
            </span>
          </div>
          <button
            onClick={() => setIsMenuOpen(true)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
            style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[12px] font-medium text-white/25 mb-0.5">{getGreeting()}</p>
        <h1
          className="text-[40px] font-black text-white leading-none"
          style={{ letterSpacing: '-0.04em' }}
        >
          FreshTrack
        </h1>
      </header>

      {items.length > 0 && (
        <>
          {/* ── HERO ───────────────────────────────────────────── */}
          <div className="px-5 mb-3">
            <button
              onClick={() => navigate('/category/all')}
              className="w-full text-left relative rounded-[20px] overflow-hidden group"
              style={{
                background: '#111111',
                border: `1px solid ${heroColor}22`,
                boxShadow: `0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)`,
              }}
            >
              {/* ambient glow */}
              <div
                className="absolute -top-16 -right-10 w-56 h-56 rounded-full pointer-events-none"
                style={{ background: `radial-gradient(circle, ${heroColor}18 0%, transparent 65%)` }}
              />
              {/* faint left stripe */}
              <div
                className="absolute top-0 left-0 w-[3px] h-full rounded-l-[20px]"
                style={{ background: `linear-gradient(to bottom, ${heroColor}80, ${heroColor}10)` }}
              />

              <div className="relative px-5 pt-4 pb-4">
                {/* top row */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p
                      className="text-[9px] font-black uppercase tracking-[0.2em] mb-1"
                      style={{ color: `${heroColor}70` }}
                    >
                      {heroLabel}
                    </p>
                    <p className="text-[13px] font-semibold text-white/50 leading-snug">{heroSub}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p
                      className="font-black leading-none"
                      style={{ fontSize: '72px', letterSpacing: '-0.04em', color: heroColor }}
                    >
                      {heroCount}
                    </p>
                  </div>
                </div>

                {/* item rows */}
                {heroItems.length > 0 && (
                  <div
                    className="rounded-xl overflow-hidden mb-3"
                    style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.05)' }}
                  >
                    {heroItems.slice(0, 3).map((item, i) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between px-3.5 py-2.5"
                        style={{
                          borderBottom: i < Math.min(heroItems.length, 3) - 1
                            ? '1px solid rgba(255,255,255,0.05)'
                            : undefined,
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[16px] leading-none shrink-0">{item.emoji || '🛒'}</span>
                          <span className="text-[13px] font-medium text-white/70 truncate">
                            {toTitleCase(item.name)}
                          </span>
                        </div>
                        <DaysBadge daysLeft={item.days_left} color={heroColor} />
                      </div>
                    ))}
                    {heroItems.length > 3 && (
                      <div className="px-3.5 py-2 text-[11px] text-white/25 font-medium">
                        +{heroItems.length - 3} more items
                      </div>
                    )}
                  </div>
                )}

                {/* CTA row */}
                <div
                  className="flex items-center gap-1.5 transition-all group-hover:gap-2.5"
                  style={{ color: `${heroColor}65` }}
                >
                  <span className="text-[10px] font-black uppercase tracking-[0.15em]">View all items</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </button>
          </div>

          {/* ── STATS STRIP ────────────────────────────────────── */}
          <div className="px-5 mb-5">
            <div
              className="flex rounded-2xl overflow-hidden"
              style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
            >
              {[
                { label: 'Fresh',   count: stats.fresh,  color: '#22c55e' },
                { label: 'Soon',    count: stats.soon,   color: '#f59e0b' },
                { label: 'Urgent',  count: stats.urgent, color: '#ef4444' },
              ].map((s, i) => (
                <button
                  key={s.label}
                  onClick={() => navigate('/category/all')}
                  className="flex-1 flex flex-col items-center py-3.5 transition-all hover:bg-white/[0.03] active:bg-white/[0.05]"
                  style={{
                    borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.06)' : undefined,
                  }}
                >
                  <p
                    className="font-black leading-none mb-1"
                    style={{
                      fontSize: '28px',
                      letterSpacing: '-0.03em',
                      color: s.count > 0 ? s.color : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    {s.count}
                  </p>
                  <p
                    className="text-[9px] font-bold uppercase tracking-[0.15em]"
                    style={{ color: s.count > 0 ? `${s.color}60` : 'rgba(255,255,255,0.15)' }}
                  >
                    {s.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* ── BROWSE ─────────────────────────────────────────── */}
          <div className="px-5 mb-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.18em]">Browse</p>
              <button
                onClick={() => navigate('/category/all')}
                className="flex items-center gap-0.5 text-[11px] text-white/20 hover:text-white/40 transition-colors"
              >
                <span>{stats.total} items</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* All Items wide card */}
            <button
              onClick={() => navigate('/category/all')}
              className="w-full relative rounded-2xl overflow-hidden mb-2.5 group"
              style={{ height: '72px', boxShadow: '0 4px 16px rgba(0,0,0,0.35)' }}
            >
              <img
                src="https://images.unsplash.com/photo-1601599561213-832382fd07ba?auto=format&fit=crop&w=800&q=90"
                alt="All"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/65 to-black/25" />
              <div className="absolute inset-0 flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(200,245,60,0.12)', border: '1px solid rgba(200,245,60,0.2)' }}
                  >
                    <span className="text-[16px] leading-none">🛒</span>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/30 mb-0.5">All Items</p>
                    <p className="text-white font-black text-[22px] leading-none" style={{ letterSpacing: '-0.03em' }}>
                      {stats.total}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#c8f53c]/50 group-hover:text-[#c8f53c] transition-colors" />
              </div>
            </button>

            {/* Category grid */}
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const count = countByCategory(cat.key);
                return (
                  <button
                    key={cat.key}
                    onClick={() => navigate(`/category/${cat.key}`)}
                    className="relative rounded-xl overflow-hidden group"
                    style={{ aspectRatio: '0.9', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                  >
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />

                    {count > 0 && (
                      <div
                        className="absolute top-2 right-2 min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 text-[9px] font-black"
                        style={{ backgroundColor: `${cat.color}30`, color: cat.color }}
                      >
                        {count}
                      </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 px-2 pb-2.5 text-center">
                      <span className="text-[15px] block mb-0.5">{cat.emoji}</span>
                      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/65 leading-tight">
                        {cat.label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── EXPIRY RING (urgent indicator strip) ───────────── */}
          {(hasUrgent || hasSoon) && (
            <div className="px-5 mb-5">
              <div
                className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                style={{
                  background: '#111111',
                  border: '1px solid rgba(255,255,255,0.06)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: hasUrgent ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)' }}
                >
                  <Flame
                    className="w-4.5 h-4.5"
                    style={{ color: hasUrgent ? '#ef4444' : '#f59e0b' }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-[13px] font-bold leading-tight">
                    {hasUrgent ? `${stats.urgent} item${stats.urgent !== 1 ? 's' : ''} expiring urgently` : `${stats.soon} item${stats.soon !== 1 ? 's' : ''} expiring soon`}
                  </p>
                  <p className="text-[11px] text-white/30 mt-0.5">
                    {hasUrgent ? 'Use or freeze today to avoid waste' : 'Plan meals around these items'}
                  </p>
                </div>
                <button
                  onClick={() => navigate('/category/all')}
                  className="text-[10px] font-black uppercase tracking-[0.12em] px-3 py-1.5 rounded-lg shrink-0 transition-colors"
                  style={{
                    color: hasUrgent ? '#ef4444' : '#f59e0b',
                    background: hasUrgent ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                  }}
                >
                  View
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── EMPTY STATE ────────────────────────────────────────── */}
      {!loading && items.length === 0 && (
        <div className="px-5 flex flex-col items-center justify-center py-20 text-center">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
            style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <Leaf className="w-8 h-8 text-[#c8f53c]/40" />
          </div>
          <p className="text-white font-black text-xl mb-2" style={{ letterSpacing: '-0.02em' }}>
            Nothing tracked yet
          </p>
          <p className="text-white/30 text-sm mb-8 leading-relaxed">
            Scan a grocery receipt to start<br />tracking your pantry
          </p>
          <button
            onClick={() => navigate('/scan')}
            className="px-8 py-3.5 bg-[#c8f53c] hover:bg-[#b8e030] text-black rounded-2xl font-black transition-all duration-200"
            style={{ letterSpacing: '-0.01em', boxShadow: '0 4px 20px rgba(200,245,60,0.35)' }}
          >
            Scan Receipt
          </button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
