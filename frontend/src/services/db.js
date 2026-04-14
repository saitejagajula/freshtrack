export function getDaysLeft(expiryDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
}

export function getItemFreshness(daysLeft, shelfDays) {
  const ratio = shelfDays > 0 ? daysLeft / shelfDays : 0;
  if (ratio > 0.6) return 'fresh';
  if (ratio > 0.3) return 'soon';
  return 'urgent';
}

export function calculateExpiryDate(purchaseDate, shelfDays) {
  const base = purchaseDate || new Date().toISOString().split('T')[0];
  const date = new Date(base);
  date.setDate(date.getDate() + shelfDays);
  return date.toISOString().split('T')[0];
}
