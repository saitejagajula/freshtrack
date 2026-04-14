import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItems } from '../hooks/useItems';
import { updateItemState, markItemUsed, deleteItem } from '../services/api';
import ItemCard from '../components/ItemCard';
import BottomNav from '../components/BottomNav';
import RecipeScreen from '../components/RecipeScreen';

const CATEGORY_META = {
  all: {
    label: 'All Items',
    emoji: '🛒',
    image: 'https://images.unsplash.com/photo-1601599561213-832382fd07ba?auto=format&fit=crop&w=900&q=90',
    color: '#c8f53c',
    desc: 'Everything in your pantry',
  },
  produce: {
    label: 'Veggies & Fruits',
    emoji: '🥦',
    image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=900&q=90',
    color: '#22c55e',
    desc: 'Fresh fruits and vegetables',
  },
  dairy: {
    label: 'Dairy',
    emoji: '🥛',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=900&q=90',
    color: '#60a5fa',
    desc: 'Milk, cheese, eggs & more',
  },
  meat: {
    label: 'Meat',
    emoji: '🥩',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=900&q=90',
    color: '#f87171',
    desc: 'Fresh and frozen meats',
  },
  snacks: {
    label: 'Groceries',
    emoji: '🛍️',
    image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=900&q=90',
    color: '#fb923c',
    desc: 'Pantry staples and snacks',
  },
  medicine: {
    label: 'Medicine',
    emoji: '💊',
    image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=900&q=90',
    color: '#f472b6',
    desc: 'Medicine and health products',
  },
};

function filterByCategory(items, key) {
  if (key === 'all') return items;
  if (key === 'medicine') return items.filter((i) => i.category === 'medicine' || i.category === 'health');
  if (key === 'snacks') return items.filter((i) => i.category === 'snacks' || i.category === 'pantry');
  return items.filter((i) => i.category === key);
}

export default function CategoryScreen() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { items, loading, reload, optimisticRemove, optimisticUpdate } = useItems();
  const [recipeItems, setRecipeItems] = useState(null);

  const meta = CATEGORY_META[key] || CATEGORY_META.all;

  const categoryItems = filterByCategory(items, key).sort((a, b) => a.days_left - b.days_left);

  const stats = {
    fresh: categoryItems.filter((i) => i.freshness === 'fresh').length,
    soon: categoryItems.filter((i) => i.freshness === 'soon').length,
    urgent: categoryItems.filter((i) => i.freshness === 'urgent').length,
  };

  const handleStateChange = async (id, newState, newShelfDays) => {
    const today = new Date().toISOString().split('T')[0];
    const { calculateExpiryDate } = await import('../services/db');
    optimisticUpdate(id, {
      state: newState,
      shelf_days: newShelfDays,
      expiry_date: calculateExpiryDate(today, newShelfDays),
    });
    try {
      await updateItemState(id, newState, newShelfDays);
    } catch (e) {
      console.error(e);
      reload(true);
    }
  };

  const handleMarkUsed = async (id) => {
    optimisticRemove(id);
    try {
      await markItemUsed(id);
    } catch (e) {
      console.error(e);
      reload(true);
    }
  };

  const handleDelete = async (id) => {
    optimisticRemove(id);
    try {
      await deleteItem(id);
    } catch (e) {
      console.error(e);
      reload(true);
    }
  };
  const handleGetRecipe = (item) => {
    const expiring = items.filter(
      (i) => (i.freshness === 'urgent' || i.freshness === 'soon') && (i.category === 'food' || !i.category)
    );
    setRecipeItems(expiring.length > 0 ? expiring : [item]);
  };

  if (recipeItems) {
    return <RecipeScreen items={recipeItems} onClose={() => setRecipeItems(null)} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-36">
      {/* Hero */}
      <div className="relative h-[260px] shrink-0">
        <img
          src={meta.image}
          alt={meta.label}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-[#0a0a0a]" />

        {/* Back button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="absolute top-14 left-5 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/25 flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="absolute bottom-8 left-5 right-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: meta.color }}>
                Category
              </p>
              <h1 className="text-[34px] font-black text-white leading-tight tracking-tight">
                {meta.emoji} {meta.label}
              </h1>
              <p className="text-white/50 text-sm mt-0.5">{meta.desc}</p>
            </div>
            {categoryItems.length > 0 && (
              <div
                className="text-4xl font-black"
                style={{ color: meta.color, letterSpacing: '-0.03em' }}
              >
                {categoryItems.length}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="px-5 mb-5">
        <div
          className="flex rounded-2xl overflow-hidden"
          style={{ background: '#111111', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
        >
          {[
            { label: 'Fresh',  count: stats.fresh,  color: '#22c55e' },
            { label: 'Soon',   count: stats.soon,   color: '#f59e0b' },
            { label: 'Urgent', count: stats.urgent, color: '#ef4444' },
          ].map((s, i) => (
            <div
              key={s.label}
              className="flex-1 flex flex-col items-center py-3.5"
              style={{ borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.06)' : undefined }}
            >
              <p
                className="font-black leading-none mb-1"
                style={{ fontSize: '26px', letterSpacing: '-0.03em', color: s.count > 0 ? s.color : 'rgba(255,255,255,0.1)' }}
              >
                {s.count}
              </p>
              <p
                className="text-[9px] font-bold uppercase tracking-[0.15em]"
                style={{ color: s.count > 0 ? `${s.color}60` : 'rgba(255,255,255,0.15)' }}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="px-5 space-y-3">
        {loading && (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: `${meta.color} transparent transparent transparent` }} />
          </div>
        )}

        {!loading && categoryItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-5xl mb-4">{meta.emoji}</span>
            <p className="text-white font-bold text-lg mb-1">No {key === 'all' ? 'items' : meta.label} yet</p>
            <p className="text-[#6b7280] text-sm mb-6">Scan a receipt to add items here</p>
            <button
              onClick={() => navigate('/scan')}
              className="px-6 py-3 rounded-xl font-bold text-white bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25 transition-all duration-200"
            >
              Scan Receipt
            </button>
          </div>
        )}

        {!loading && categoryItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            onStateChange={handleStateChange}
            onGetRecipe={handleGetRecipe}
            onMarkUsed={handleMarkUsed}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <BottomNav />
    </div>
  );
}
