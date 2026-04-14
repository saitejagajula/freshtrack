import { useState, useRef, useEffect } from 'react';
import { Snowflake, ChefHat, MoreHorizontal, Check, Trash2 } from 'lucide-react';
import ColourBar from './ColourBar';

const FRESHNESS_COLOR = {
  fresh: '#22c55e',
  soon: '#f59e0b',
  urgent: '#ef4444',
};

const FRESHNESS_LABEL = {
  fresh: 'Fresh',
  soon: 'Use Soon',
  urgent: 'Urgent',
};

function toTitleCase(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function DaysDisplay({ daysLeft, color }) {
  if (daysLeft <= 0) {
    return (
      <span
        className="text-[11px] font-black px-2.5 py-1 rounded-lg shrink-0"
        style={{ color, backgroundColor: `${color}20` }}
      >
        Expired
      </span>
    );
  }
  if (daysLeft === 1) {
    return (
      <span
        className="text-[11px] font-black px-2.5 py-1 rounded-lg shrink-0"
        style={{ color, backgroundColor: `${color}20` }}
      >
        Today
      </span>
    );
  }
  return (
    <div className="shrink-0 text-right">
      <span className="text-[22px] font-black leading-none" style={{ color }}>
        {daysLeft}
      </span>
      <p className="text-[9px] text-white/25 font-medium">days</p>
    </div>
  );
}

export default function ItemCard({ item, onStateChange, onGetRecipe, onMarkUsed, onDelete }) {
  const accentColor = FRESHNESS_COLOR[item.freshness] || '#22c55e';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  return (
    <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/8 hover:border-white/12 transition-all duration-200">
      <div className="flex">
        {/* Emoji column */}
        <div
          className="w-[80px] shrink-0 flex items-center justify-center relative"
          style={{
            background: `radial-gradient(circle at center, ${accentColor}22 0%, transparent 70%)`,
            minHeight: '88px',
          }}
        >
          <span className="text-[38px] select-none">{item.emoji || '🛒'}</span>
          {item.state === 'frozen' && (
            <div className="absolute top-2 left-2 w-5 h-5 bg-[#60a5fa]/20 rounded-md flex items-center justify-center">
              <Snowflake className="w-3 h-3 text-[#60a5fa]" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 px-3 pt-3 pb-2.5">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-white leading-snug truncate">
                {toTitleCase(item.name)}
              </h3>
              {item.brand && (
                <p className="text-[11px] text-white/25 mt-0.5 truncate">{toTitleCase(item.brand)}</p>
              )}
            </div>
            <DaysDisplay daysLeft={item.days_left} color={accentColor} />
          </div>

          {/* Freshness pill + store */}
          <div className="flex items-center gap-2 mb-2.5">
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ color: accentColor, backgroundColor: `${accentColor}18` }}
            >
              {FRESHNESS_LABEL[item.freshness] || 'Fresh'}
            </span>
            {(item.store_name || item.purchase_date) && (
              <span className="text-[10px] text-white/20 truncate">
                {item.store_name || ''}
                {item.store_name && item.purchase_date ? ' · ' : ''}
                {item.purchase_date
                  ? new Date(item.purchase_date + 'T00:00:00').toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })
                  : ''}
              </span>
            )}
          </div>

          <ColourBar daysLeft={item.days_left} shelfDays={item.shelf_days} />
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-2 px-3 pb-3 pt-1 border-t border-white/5">
        {item.state === 'frozen' && (
          <>
            <button
              onClick={() => onStateChange(item.id, 'fresh', 2)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/6 hover:bg-white/12 border border-white/8 rounded-lg text-xs font-semibold text-white/50 hover:text-white transition-colors"
            >
              <Snowflake className="w-3.5 h-3.5" /> Thawed
            </button>
            <button
              onClick={() => onStateChange(item.id, 'cooked', 4)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/6 hover:bg-white/12 border border-white/8 rounded-lg text-xs font-semibold text-white/50 hover:text-white transition-colors"
            >
              <ChefHat className="w-3.5 h-3.5" /> Cooked
            </button>
          </>
        )}

        {(item.state === 'fresh' || item.state === 'cooked') && (
          <button
            onClick={() => onGetRecipe(item)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#c8f53c]/8 hover:bg-[#c8f53c]/15 border border-[#c8f53c]/15 rounded-lg text-xs font-semibold text-[#c8f53c] transition-colors"
          >
            <ChefHat className="w-3.5 h-3.5" /> Get Recipe
          </button>
        )}

        <div className="relative ml-auto" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="p-2 hover:bg-white/8 rounded-lg text-white/20 hover:text-white/60 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 bottom-10 w-44 bg-[#111]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-10 overflow-hidden">
              {(item.state === 'fresh' || item.state === 'cooked') && (
                <button
                  onClick={() => { onMarkUsed(item.id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-white/50 hover:text-white hover:bg-white/8 transition-colors"
                >
                  <Check className="w-4 h-4" /> Mark as Used
                </button>
              )}
              <button
                onClick={() => { onDelete(item.id); setMenuOpen(false); }}
                className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-[#ef4444]/70 hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
