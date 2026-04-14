import { Home, ScanLine, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/dashboard' || location.pathname.startsWith('/category');
  const isScan = location.pathname === '/scan';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30">
      {/* Gradient fade */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent pointer-events-none" />

      <div className="relative max-w-[420px] mx-auto px-10 pb-9 pt-3 flex items-end justify-between">

        {/* Home */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex flex-col items-center gap-1.5 group"
        >
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${
              isHome
                ? 'bg-white/10 border border-white/15'
                : 'group-hover:bg-white/6'
            }`}
          >
            <Home
              className={`w-5 h-5 transition-colors duration-200 ${
                isHome ? 'text-white' : 'text-white/25 group-hover:text-white/45'
              }`}
              strokeWidth={isHome ? 2.5 : 1.5}
            />
          </div>
          <span
            className={`text-[10px] font-semibold tracking-wide transition-colors duration-200 ${
              isHome ? 'text-white/50' : 'text-white/20'
            }`}
          >
            Home
          </span>
        </button>

        {/* Scan — lime hero button */}
        <button
          onClick={() => navigate('/scan')}
          className="flex flex-col items-center gap-1.5 group -mt-6"
        >
          <div
            className={`w-[62px] h-[62px] rounded-full flex items-center justify-center bg-[#c8f53c] transition-all duration-200 group-hover:scale-105 ${
              isScan
                ? 'shadow-[0_0_40px_rgba(200,245,60,0.75)]'
                : 'shadow-[0_0_22px_rgba(200,245,60,0.4)] group-hover:shadow-[0_0_36px_rgba(200,245,60,0.65)]'
            }`}
          >
            <ScanLine className="w-6 h-6 text-black" strokeWidth={2} />
          </div>
          <span className="text-[10px] font-bold tracking-wide text-[#c8f53c]">Scan</span>
        </button>

        {/* Profile */}
        <button className="flex flex-col items-center gap-1.5 group">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center group-hover:bg-white/6 transition-all duration-200">
            <User className="w-5 h-5 text-white/25 group-hover:text-white/45 transition-colors duration-200" strokeWidth={1.5} />
          </div>
          <span className="text-[10px] font-semibold tracking-wide text-white/20">Profile</span>
        </button>

      </div>
    </nav>
  );
}
