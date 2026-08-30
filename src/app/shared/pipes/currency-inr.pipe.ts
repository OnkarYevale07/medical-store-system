import { Pipe, PipeTransform } from '@angular/core';
import { formatCurrency } from '../../core/utils/currency.utils';

/**
 * CurrencyInrPipe — formats numbers as Indian Rupee currency.
 *
 * USAGE:
 *   {{ 1234.56 | currencyInr }}          → ₹1,234.56
 *   {{ 99 | currencyInr: 0 }}            → ₹99
 *   {{ medicine.mrp | currencyInr }}     → ₹250.00
 */
@Pipe({
  name: 'currencyInr',
  standalone: true,
  pure: true, // Pure pipe: only recalculates when input changes
})
export class CurrencyInrPipe implements PipeTransform {
  transform(value: number | null | undefined, decimals = 2): string {
    if (value === null || value === undefined) return '—';
    return formatCurrency(value, decimals);
  }
}
