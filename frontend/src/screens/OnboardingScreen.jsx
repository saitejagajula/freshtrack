import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Camera, Zap, Bell, Leaf } from 'lucide-react';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=90';

const BENTO = [
  {
    title: 'List of greens',
    desc: 'Spinach, zucchini, brussels sprouts, peas...',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=90',
  },
  {
    title: 'Your last recipe',
    desc: 'Asparagus, broccoli, green beans, cucum...',
    image:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=90',
  },
];

const steps = [
  {
    num: '01',
    Icon: Camera,
    label: 'Scan your receipt',
    sub: 'Point your camera at any grocery receipt',
    color: '#c8f53c',
  },
  {
    num: '02',
    Icon: Zap,
    label: 'AI reads every item',
    sub: 'Category, expiry & shelf life — instantly',
    color: '#60a5fa',
  },
  {
    num: '03',
    Icon: Bell,
    label: 'Get alerts before expiry',
    sub: 'Never waste food or miss a use-by date',
    color: '#f59e0b',
  },
];

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">
      {/* Hero Image */}
      <div className="relative h-[400px] shrink-0">
        <img
          src={HERO_IMAGE}
          alt="Fresh vegetables"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-[#0a0a0a]" />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 px-5 pt-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#c8f53c] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(200,245,60,0.4)]">
              <Leaf className="w-5 h-5 text-black" strokeWidth={2.5} />
            </div>
            <span className="text-white font-black text-xl tracking-tight">FreshTrack</span>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-1.5 rounded-full border border-white/25 bg-white/10 backdrop-blur-md text-white text-sm font-medium"
          >
            Sign in
          </button>
        </div>

        {/* Hero text */}
        <div className="absolute bottom-10 left-5 right-5">
          <p className="text-[#c8f53c] text-[11px] font-bold uppercase tracking-widest mb-2">
            Smart Pantry Tracker
          </p>
          <h1 className="text-[42px] font-black text-white leading-[1.05] tracking-tight">
            Shop Smart,<br />
            Eat <span className="text-[#c8f53c]">Fresh</span>
          </h1>
          <p className="text-white/50 text-sm mt-2 leading-relaxed">
            AI-powered grocery tracking that tells<br />you exactly what to use and when.
          </p>
        </div>
      </div>

      {/* Bento Cards */}
      <div
        className={`px-5 mb-6 -mt-1 transition-all duration-500 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="grid grid-cols-2 gap-3">
          {BENTO.map((card, i) => (
            <div key={i} className="relative rounded-2xl overflow-hidden h-[140px]">
              <img
                src={card.image}
                alt={card.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 p-3">
                <p className="text-white font-bold text-sm leading-tight">{card.title}</p>
                <p className="text-white/50 text-[11px] mt-0.5 leading-tight">{card.desc}</p>
                <p className="text-[#c8f53c] text-[11px] font-bold mt-1.5 tracking-wide">MORE →</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works — premium stepper */}
      <div
        className={`px-5 mb-6 transition-all duration-500 delay-100 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <p className="text-[11px] text-white/25 font-bold uppercase tracking-widest mb-4">
          How it works
        </p>

        <div className="space-y-0">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4">
              {/* Icon column with connector line */}
              <div className="flex flex-col items-center">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `${step.color}12`,
                    borderColor: `${step.color}30`,
                  }}
                >
                  <step.Icon className="w-4.5 h-4.5" style={{ color: step.color }} strokeWidth={2} />
                </div>
                {i < steps.length - 1 && (
                  <div className="w-px flex-1 bg-white/8 my-1" style={{ minHeight: '20px' }} />
                )}
              </div>

              {/* Text */}
              <div className="pb-5 pt-1.5">
                <span
                  className="text-[10px] font-black tracking-widest block mb-0.5"
                  style={{ color: step.color }}
                >
                  {step.num}
                </span>
                <p className="text-[14px] font-bold text-white leading-snug">{step.label}</p>
                <p className="text-[12px] text-white/35 mt-0.5 leading-relaxed">{step.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div
        className={`mt-auto px-5 pb-10 space-y-3 transition-all duration-500 delay-200 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <button
          onClick={() => navigate('/signup')}
          className="w-full h-14 bg-[#c8f53c] hover:bg-[#b8e030] text-black font-black text-base rounded-2xl transition-all duration-200 shadow-[0_0_30px_rgba(200,245,60,0.35)]"
        >
          Get Started — It&apos;s Free
        </button>
        <button
          onClick={() => navigate('/login')}
          className="w-full h-12 bg-white/5 hover:bg-white/8 backdrop-blur-sm border border-white/10 text-white/60 hover:text-white font-medium text-sm rounded-2xl transition-all duration-200"
        >
          Already have an account?{' '}
          <span className="text-[#c8f53c] font-bold">Sign in</span>
        </button>
      </div>
    </div>
  );
}
