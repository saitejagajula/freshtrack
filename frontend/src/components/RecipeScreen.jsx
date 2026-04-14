import { useState, useEffect } from 'react';
import { X, ChefHat, Clock, Users, AlertTriangle } from 'lucide-react';
import { generateRecipe } from '../services/api';

export default function RecipeScreen({ items, onClose }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const apiItems = items.map((item) => ({
      name: item.name,
      days_left: item.days_left,
    }));

    generateRecipe(apiItems)
      .then(setRecipe)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [items]);

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] z-50 flex flex-col overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-[#222222] px-5 pt-14 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ChefHat className="w-5 h-5 text-[#22c55e]" />
          <h1 className="text-lg font-bold text-white">Recipe Suggestion</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-[#737373] hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 px-5 py-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-[#6b7280] text-sm">Generating recipe...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-[#ef4444]/20 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-[#ef4444]" />
            </div>
            <p className="text-white font-medium mb-2">Could not generate recipe</p>
            <p className="text-[#6b7280] text-sm">{error}</p>
          </div>
        )}

        {recipe && (
          <div>
            {/* Title */}
            <h2 className="text-2xl font-bold text-white mb-2">{recipe.title}</h2>
            <p className="text-[#9ca3af] text-sm mb-4">{recipe.description}</p>

            {/* Meta */}
            <div className="flex gap-4 mb-6">
              {recipe.servings && (
                <div className="flex items-center gap-1.5 text-[#6b7280] text-sm">
                  <Users className="w-4 h-4" />
                  <span>{recipe.servings} servings</span>
                </div>
              )}
            </div>

            {/* Ingredients */}
            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4 mb-4">
              <h3 className="text-sm font-semibold text-white mb-3">Ingredients</h3>
              <ul className="space-y-2">
                {recipe.ingredients?.map((ingredient, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#9ca3af]">
                    <span className="text-[#22c55e] mt-0.5">•</span>
                    <span>{ingredient}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Steps */}
            <div className="bg-[#111111] border border-[#222222] rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Instructions</h3>
              <div className="space-y-4">
                {recipe.steps?.map((step) => (
                  <div key={step.step_number} className="flex gap-3">
                    <div className="w-6 h-6 bg-[#22c55e]/20 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-[#22c55e]">{step.step_number}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#e5e7eb]">{step.instruction}</p>
                      {step.timer_seconds > 0 && (
                        <div className="flex items-center gap-1 mt-1.5">
                          <Clock className="w-3 h-3 text-[#f59e0b]" />
                          <span className="text-xs text-[#f59e0b]">
                            {step.timer_seconds >= 60
                              ? `${Math.round(step.timer_seconds / 60)} min`
                              : `${step.timer_seconds} sec`}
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
