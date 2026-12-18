const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

export const formatMoney = (amount: number): string => pesoFormatter.format(amount);

export const HIDDEN_AMOUNT = '₱ ••••••';

/** '001234567821' -> '•••• 7821'. Full numbers are never shown on screen. */
export function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, '');
  return digits.length <= 4 ? digits : `•••• ${digits.slice(-4)}`;
}

export function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** '+₱1,250.00' for money in, '−₱500.00' for money out. */
export function formatSignedMoney(amount: number, direction: 'credit' | 'debit'): string {
  return `${direction === 'credit' ? '+' : '−'}${formatMoney(amount)}`;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
}
