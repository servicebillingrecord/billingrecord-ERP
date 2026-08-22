/**
 * Date Utility Functions for BillingRecord POS System
 * Timezone-safe local date parsing and subscription calculations.
 */

/**
 * Parses a YYYY-MM-DD string into a local Date object set to 00:00:00 local time.
 */
export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day, 0, 0, 0, 0);
  }
  return new Date(dateStr);
}

/**
 * Calculates days remaining between today and an expiry date string.
 * Positive number = days until expiry.
 * Zero or negative = expired.
 */
export function getDaysRemaining(expiryDateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const expiry = parseLocalDate(expiryDateStr);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Dynamically determines accurate subscription status based on expiry date.
 */
export function getDynamicSubscriptionStatus(expiryDateStr: string, currentStatus?: string): 'active' | 'expiring_soon' | 'expired' | 'suspended' {
  if (currentStatus === 'suspended') return 'suspended';
  const days = getDaysRemaining(expiryDateStr);
  if (days <= 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

/**
 * Formats a Date or date string to local YYYY-MM-DD
 */
export function formatLocalDate(dateObj: Date): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
