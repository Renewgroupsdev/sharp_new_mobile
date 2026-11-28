/** 1234567 -> "₹12.3L", 25400 -> "₹25.4K" (Indian short format) */
export const formatCurrencyShort = (amount: number): string => {
  const abs = Math.abs(amount);
  const fixed = (n: number) => n.toFixed(1).replace(/\.0$/, '');
  if (abs >= 1e7) {
    return `₹${fixed(amount / 1e7)}Cr`;
  }
  if (abs >= 1e5) {
    return `₹${fixed(amount / 1e5)}L`;
  }
  if (abs >= 1e3) {
    return `₹${fixed(amount / 1e3)}K`;
  }
  return `₹${amount}`;
};

/** "Good morning" / "Good afternoon" / "Good evening" */
export const greetingFor = (date = new Date()): string => {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
};
