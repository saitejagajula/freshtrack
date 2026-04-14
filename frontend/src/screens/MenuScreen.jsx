import { useEffect } from 'react';
import { X, Bell, BarChart2, Package, Info, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { Icon: Bell, label: 'Notifications' },
  { Icon: BarChart2, label: 'My Statistics' },
  { Icon: Package, label: 'My Products' },
  { Icon: Info, label: 'About FreshTrack' },
];

export default function MenuScreen({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email || '';
  const initials = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleSignOut = async () => {
    onClose();
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop — fixed covers full viewport */}
      <div
        className={`fixed inset-0 bg-black/70 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer — fixed, aligned to right edge of 390px app column.
          When closing, translate by (own width + right offset) so it goes fully off-screen. */}
      <div
        className="fixed top-0 h-full w-[82%] max-w-[320px] z-50 transition-transform duration-300 ease-out"
        style={{
          right: 'max(0px, calc((100vw - 390px) / 2))',
          transform: isOpen
            ? 'translateX(0)'
            : 'translateX(calc(100% + max(0px, (100vw - 390px) / 2)))',
        }}
      >
        {/* Glass panel */}
        <div className="flex flex-col h-full bg-black/70 backdrop-blur-2xl border-l border-white/10">

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-12 right-5 w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Profile */}
          <div className="px-5 pt-14 pb-6">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[#c8f53c]/15 border border-[#c8f53c]/30 flex items-center justify-center">
                <span className="text-2xl font-black text-[#c8f53c]">{initials}</span>
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{displayName}</h2>
                <p className="text-[12px] text-white/35 mt-0.5">{displayEmail}</p>
              </div>
            </div>
          </div>

          <div className="h-px bg-white/8 mx-5" />

          {/* Menu Items */}
          <nav className="flex-1 py-3">
            {menuItems.map(({ Icon, label }) => (
              <div
                key={label}
                className="w-full h-[52px] px-5 flex items-center justify-between opacity-40 cursor-not-allowed"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-white/50" strokeWidth={1.5} />
                  </div>
                  <span className="text-[14px] text-white/80">{label}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/25">Soon</span>
              </div>
            ))}

            <div className="h-px bg-white/8 mx-5 my-2" />

            {/* Sign Out */}
            <button
              onClick={handleSignOut}
              className="w-full h-[52px] px-5 flex items-center gap-4 hover:bg-[#ef4444]/8 transition-colors group"
            >
              <div className="w-8 h-8 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/20 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-[#ef4444]" strokeWidth={1.5} />
              </div>
              <span className="text-[14px] text-[#ef4444]">Sign out</span>
            </button>
          </nav>

          {/* Version */}
          <div className="py-6 text-center">
            <p className="text-[11px] text-white/15 font-medium tracking-wider">FRESHTRACK v1.0.0</p>
          </div>
        </div>
      </div>
    </>
  );
}
