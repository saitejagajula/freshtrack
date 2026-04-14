import { Clock } from 'lucide-react';

export default function UrgentBanner({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="px-5 mb-5">
      <div className="bg-white/5 backdrop-blur-sm border border-[#ef4444]/20 rounded-2xl overflow-hidden">
        {/* Header strip */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
          <div className="w-5 h-5 rounded-full bg-[#ef4444]/20 flex items-center justify-center">
            <Clock className="w-3 h-3 text-[#ef4444]" strokeWidth={2.5} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#ef4444]">
            Use Today
          </span>
        </div>

        {/* Item rows */}
        <div className="px-4 py-2">
          {items.slice(0, 3).map((item, i) => (
            <div
              key={item.id}
              className={`flex items-center justify-between py-2.5 ${
                i < Math.min(items.length, 3) - 1 ? 'border-b border-white/5' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-base leading-none">{item.emoji || '🛒'}</span>
                <span className="text-sm font-medium text-white">
                  {item.name
                    ? item.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
                    : ''}
                </span>
              </div>
              <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-full bg-[#ef4444]/10 text-[#ef4444]">
                {item.days_left <= 0 ? 'Expired' : item.days_left === 1 ? 'Today' : `${item.days_left}d left`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
