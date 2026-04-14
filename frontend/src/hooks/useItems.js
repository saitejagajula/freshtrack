import { useState, useEffect, useCallback } from 'react';
import { getActiveItems, getDaysLeft, getItemFreshness, calculateExpiryDate } from '../services/api';

export function useItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Full reload — only used on mount. Never sets loading=true mid-session
  // so existing items stay visible while fresh data arrives.
  const reload = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);
      const rawItems = await getActiveItems();
      const enriched = rawItems.map((item) => {
        const daysLeft = getDaysLeft(item.expiry_date);
        return {
          ...item,
          days_left: daysLeft,
          freshness: getItemFreshness(daysLeft, item.shelf_days),
        };
      });
      setItems(enriched);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Instantly remove an item from local state (optimistic delete/mark-used).
  // Call this BEFORE the API request so the UI responds immediately.
  // If the API call fails, call reload(true) to restore correct state.
  const optimisticRemove = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // Instantly patch one item's fields in local state (optimistic state-change).
  // Recomputes days_left and freshness when expiry_date / shelf_days change.
  const optimisticUpdate = useCallback((id, changes) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...changes };
        // Recompute derived fields whenever time-related fields change
        if (changes.expiry_date !== undefined || changes.shelf_days !== undefined) {
          const daysLeft = getDaysLeft(merged.expiry_date);
          merged.days_left = daysLeft;
          merged.freshness = getItemFreshness(daysLeft, merged.shelf_days);
        }
        return merged;
      })
    );
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, loading, error, reload, optimisticRemove, optimisticUpdate };
}

// Re-export so CategoryScreen can compute the new expiry date for optimistic state updates
export { calculateExpiryDate };
