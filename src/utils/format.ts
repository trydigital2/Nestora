export function formatPrice(price: number, listingType: 'sale' | 'rent', currency: 'USD' | 'INR' = 'USD') {
  if (currency === 'INR') {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${listingType === 'rent' ? '/mo' : ''}`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L${listingType === 'rent' ? '/mo' : ''}`;
    return `₹${price.toLocaleString('en-IN')}${listingType === 'rent' ? '/mo' : ''}`;
  }
  const formatted = price.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  return listingType === 'rent' ? `${formatted}/mo` : formatted;
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}
