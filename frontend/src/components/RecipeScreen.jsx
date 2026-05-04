import { useState, useEffect } from 'react';
import { FT, Icon } from '../ds.jsx';
import { generateRecipe } from '../services/api';

export default function RecipeScreen({ items, onClose }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const apiItems = items.map((item) => ({ name: item.name, days_left: item.days_left }));
    generateRecipe(apiItems)
      .then(setRecipe)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [items]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: FT.cream, zIndex: 50, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>

      {/* header */}
      <div style={{ position: 'sticky', top: 0, background: `${FT.cream}f2`, backdropFilter: 'blur(12px)', borderBottom: `1px solid ${FT.ink12}`, padding: '56px 20px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 11, background: FT.creamDeep, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 2v6a4 4 0 004 4h0a4 4 0 004-4V2M3 10h18M7 22h10" stroke={FT.primaryInk} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div style={{ fontFamily: FT.display, fontSize: 22, fontWeight: 400, letterSpacing: -0.4, color: FT.primaryInk }}>Recipe Suggestion</div>
        </div>
        <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 11, background: FT.paper, border: `1px solid ${FT.ink12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {Icon.close(FT.ink70, 2)}
        </button>
      </div>

      <div style={{ flex: 1, padding: '24px 20px 40px' }}>

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 16 }}>
            <div style={{ width: 48, height: 48, border: `2.5px solid ${FT.primaryInk}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>Generating recipe…</div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {error && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 80, textAlign: 'center', gap: 12 }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: `${FT.tomato}14`, border: `1px solid ${FT.tomato}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 9v5M12 17h.01" stroke={FT.tomato} strokeWidth="2" strokeLinecap="round"/><path d="M10.3 4.4L2.7 17.5A2 2 0 004.4 20.5h15.2a2 2 0 001.7-3L13.7 4.4a2 2 0 00-3.4 0z" stroke={FT.tomato} strokeWidth="1.7" strokeLinejoin="round"/></svg>
            </div>
            <div style={{ fontFamily: FT.sans, fontSize: 15, fontWeight: 600, color: FT.primaryInk }}>Could not generate recipe</div>
            <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70 }}>{error}</div>
          </div>
        )}

        {recipe && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* title */}
            <div>
              <div style={{ fontFamily: FT.display, fontSize: 30, fontWeight: 400, letterSpacing: -0.8, color: FT.primaryInk, lineHeight: 1.1 }}>{recipe.title}</div>
              {recipe.description && (
                <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink70, lineHeight: 1.5, marginTop: 8 }}>{recipe.description}</div>
              )}
              {recipe.servings && (
                <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 999, background: FT.paper, border: `1px solid ${FT.ink12}`, fontFamily: FT.sans, fontSize: 13, color: FT.ink70 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke={FT.ink50} strokeWidth="1.7" strokeLinecap="round"/><circle cx="9" cy="7" r="4" stroke={FT.ink50} strokeWidth="1.7"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke={FT.ink50} strokeWidth="1.7" strokeLinecap="round"/></svg>
                  {recipe.servings} servings
                </div>
              )}
            </div>

            {/* ingredients */}
            <div style={{ background: FT.paper, borderRadius: 20, padding: '18px 18px 16px', border: `1px solid ${FT.ink06}` }}>
              <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: FT.ink50, marginBottom: 12 }}>Ingredients</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recipe.ingredients?.map((ingredient, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ width: 6, height: 6, borderRadius: 999, background: FT.fresh, flexShrink: 0, marginTop: 6 }} />
                    <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink, lineHeight: 1.4 }}>{ingredient}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* steps */}
            <div style={{ background: FT.paper, borderRadius: 20, padding: '18px 18px 16px', border: `1px solid ${FT.ink06}` }}>
              <div style={{ fontFamily: FT.sans, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: FT.ink50, marginBottom: 14 }}>Instructions</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {recipe.steps?.map((step) => (
                  <div key={step.step_number} style={{ display: 'flex', gap: 14 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 999, background: FT.primaryInk, color: FT.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: FT.sans, fontSize: 11, fontWeight: 700 }}>
                      {step.step_number}
                    </div>
                    <div style={{ flex: 1, paddingTop: 3 }}>
                      <div style={{ fontFamily: FT.sans, fontSize: 14, color: FT.ink, lineHeight: 1.5 }}>{step.instruction}</div>
                      {step.timer_seconds > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={FT.warn} strokeWidth="2"/><path d="M12 7v5l3 3" stroke={FT.warn} strokeWidth="2" strokeLinecap="round"/></svg>
                          <span style={{ fontFamily: FT.sans, fontSize: 12, color: FT.warn, fontWeight: 600 }}>
                            {step.timer_seconds >= 60 ? `${Math.round(step.timer_seconds / 60)} min` : `${step.timer_seconds} sec`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
