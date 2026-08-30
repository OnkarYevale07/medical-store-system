import { Pipe, PipeTransform } from '@angular/core';
import { daysUntil } from '../../core/utils/date.utils';
import { EXPIRY_THRESHOLDS } from '../../core/constants/app.constants';

export type ExpiryStatus = 'expired' | 'critical' | 'warning' | 'attention' | 'ok';

export interface ExpiryStatusResult {
  status: ExpiryStatus;
  label: string;
  daysRemaining: number;
  cssClass: string;
  badgeClass: string;
}

/**
 * Returns the expiry status for a given expiry date.
 * Pure function — usable in pipes, services, and tests.
 */
export function getExpiryStatus(expiryDate: Date | string): ExpiryStatusResult {
  const days = daysUntil(new Date(expiryDate));

  if (days < 0) {
    return {
      status: 'expired',
      label: 'Expired',
      daysRemaining: days,
      cssClass: 'text-red-600 dark:text-red-400',
      badgeClass: 'badge badge-danger',
    };
  }
  if (days <= EXPIRY_THRESHOLDS.CRITICAL) {
    return {
      status: 'critical',
      label: `${days}d left`,
      daysRemaining: days,
      cssClass: 'text-red-600 dark:text-red-400',
      badgeClass: 'badge badge-danger',
    };
  }
  if (days <= EXPIRY_THRESHOLDS.WARNING) {
    return {
      status: 'warning',
      label: `${days}d left`,
      daysRemaining: days,
      cssClass: 'text-amber-600 dark:text-amber-400',
      badgeClass: 'badge badge-warning',
    };
  }
  if (days <= EXPIRY_THRESHOLDS.ATTENTION) {
    return {
      status: 'attention',
      label: `${days}d left`,
      daysRemaining: days,
      cssClass: 'text-yellow-600 dark:text-yellow-400',
      badgeClass: 'badge badge-warning',
    };
  }
  return {
    status: 'ok',
    label: `${days}d left`,
    daysRemaining: days,
    cssClass: 'text-green-600 dark:text-green-400',
    badgeClass: 'badge badge-success',
  };
}

/**
 * ExpiryStatusPipe — returns the full status object for a given date.
 *
 * USAGE:
 *   {{ batch.expiryDate | expiryStatus }}           → { status, label, ... }
 *   {{ (batch.expiryDate | expiryStatus).label }}   → "18d left"
 *   {{ (batch.expiryDate | expiryStatus).badgeClass }} → "badge badge-warning"
 */
@Pipe({
  name: 'expiryStatus',
  standalone: true,
  pure: true,
})
export class ExpiryStatusPipe implements PipeTransform {
  transform(value: Date | string | null | undefined): ExpiryStatusResult | null {
    if (!value) return null;
    return getExpiryStatus(value);
  }
}
