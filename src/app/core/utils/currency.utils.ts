import { CURRENCY_SYMBOL } from '../constants/app.constants';

/**
 * Currency utility functions for INR formatting.
 */

/**
 * Formats a number as Indian Rupee currency string.
 * Example: 1234567.89 → "₹12,34,567.89"
 */
export function formatCurrency(amount: number, decimals = 2): string {
  if (isNaN(amount)) return `${CURRENCY_SYMBOL}0.00`;
  return `${CURRENCY_SYMBOL}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/**
 * Formats a number as compact currency for KPI cards.
 * Example: 1234567 → "₹12.3L"
 */
export function formatCurrencyCompact(amount: number): string {
  if (amount >= 10_000_000) {
    return `${CURRENCY_SYMBOL}${(amount / 10_000_000).toFixed(1)}Cr`;
  }
  if (amount >= 100_000) {
    return `${CURRENCY_SYMBOL}${(amount / 100_000).toFixed(1)}L`;
  }
  if (amount >= 1_000) {
    return `${CURRENCY_SYMBOL}${(amount / 1_000).toFixed(1)}K`;
  }
  return formatCurrency(amount, 0);
}

/**
 * Rounds a number to the nearest paisa (2 decimal places).
 */
export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Calculates GST amount from a price and GST percentage.
 */
export function calculateGst(price: number, gstPercent: number): number {
  return roundToTwoDecimals((price * gstPercent) / 100);
}

/**
 * Calculates discount amount from a price and discount percentage.
 */
export function calculateDiscount(price: number, discountPercent: number): number {
  return roundToTwoDecimals((price * discountPercent) / 100);
}

/**
 * Calculates price after applying GST.
 * @param basePrice — price excluding GST
 */
export function priceWithGst(basePrice: number, gstPercent: number): number {
  return roundToTwoDecimals(basePrice + calculateGst(basePrice, gstPercent));
}

/**
 * Parses a currency string back to a number.
 * Handles "₹1,23,456.78" → 123456.78
 */
export function parseCurrency(value: string): number {
  return parseFloat(value.replace(/[₹,]/g, '')) || 0;
}

/**
 * Returns true if the amount is a valid positive price.
 */
export function isValidPrice(value: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= 0;
}
