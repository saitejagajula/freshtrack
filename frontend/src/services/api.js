import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export { getDaysLeft, getItemFreshness, calculateExpiryDate } from './db';

async function getToken() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

async function apiFetch(method, path, body) {
  const token = await getToken();
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${path} failed (${res.status}): ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function checkDuplicate(storeName, purchaseDate, itemNames) {
  return apiFetch('POST', '/api/batches/check-duplicate', {
    store_name: storeName,
    purchase_date: purchaseDate,
    item_names: itemNames,
  });
}

export async function saveBatch(batchData, items) {
  await apiFetch('POST', '/api/batches', { batch: batchData, items });
}

export async function getActiveItems() {
  return apiFetch('GET', '/api/items?status=active');
}

export async function updateItemState(id, newState, newShelfDays) {
  const { calculateExpiryDate } = await import('./db');
  const today = new Date().toISOString().split('T')[0];
  return apiFetch('PATCH', `/api/items/${id}`, {
    state: newState,
    shelf_days: newShelfDays,
    purchase_date: today,
    expiry_date: calculateExpiryDate(today, newShelfDays),
  });
}

export async function markItemUsed(id) {
  return apiFetch('PATCH', `/api/items/${id}/status?status=used`);
}

export async function deleteItem(id) {
  return apiFetch('DELETE', `/api/items/${id}`);
}

export async function validateImage(imageBase64) {
  const token = await getToken();
  const response = await fetch(`${API_BASE}/api/validate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ image_base64: imageBase64 }),
  });
  if (!response.ok) throw new Error(`Validation failed: ${response.statusText}`);
  return response.json();
}

export async function extractItems(imageBase64) {
  const token = await getToken();
  const response = await fetch(`${API_BASE}/api/extract`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ image_base64: imageBase64 }),
  });
  if (!response.ok) throw new Error(`Extraction failed: ${response.statusText}`);
  return response.json();
}

export async function generateRecipe(items) {
  const token = await getToken();
  const response = await fetch(`${API_BASE}/api/recipe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ items }),
  });
  if (!response.ok) throw new Error(`Recipe generation failed: ${response.statusText}`);
  return response.json();
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}
