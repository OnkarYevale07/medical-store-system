import { Pipe, PipeTransform } from '@angular/core';
import { relativeTime } from '../../core/utils/date.utils';

/**
 * RelativeDatePipe — shows human-readable relative time.
 *
 * USAGE:
 *   {{ notification.createdAt | relativeDate }}  → "5 minutes ago"
 *   {{ sale.createdAt | relativeDate }}           → "Yesterday"
 */
@Pipe({
  name: 'relativeDate',
  standalone: true,
  pure: true,
})
export class RelativeDatePipe implements PipeTransform {
  transform(value: Date | string | null | undefined): string {
    if (!value) return '—';
    return relativeTime(new Date(value));
  }
}
