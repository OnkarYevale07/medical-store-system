import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideHome, LucideChevronRight } from '@lucide/angular';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [RouterLink, LucideHome, LucideChevronRight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <ol class="breadcrumbs__list">
        <li class="breadcrumbs__item">
          <a routerLink="/dashboard" class="breadcrumbs__link breadcrumbs__link--home" aria-label="Dashboard">
            <svg lucideHome [size]="14"></svg>
          </a>
        </li>

        @for (item of items; track item.label; let last = $last) {
          <li class="breadcrumbs__separator" aria-hidden="true">
            <svg lucideChevronRight [size]="12"></svg>
          </li>
          <li class="breadcrumbs__item">
            @if (item.route && !last) {
              <a [routerLink]="item.route" class="breadcrumbs__link">{{ item.label }}</a>
            } @else {
              <span class="breadcrumbs__current" aria-current="page">{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [`
    .breadcrumbs { margin-bottom: 1rem; }
    .breadcrumbs__list { display: flex; align-items: center; gap: 0.25rem; list-style: none; margin: 0; padding: 0; flex-wrap: wrap; }
    .breadcrumbs__item { display: flex; align-items: center; }
    .breadcrumbs__separator { display: flex; align-items: center; color: var(--text-muted); }
    .breadcrumbs__link { display: flex; align-items: center; font-size: 0.8125rem; color: var(--text-secondary); text-decoration: none; transition: color 150ms; &:hover { color: var(--color-brand-600); } }
    .breadcrumbs__current { font-size: 0.8125rem; color: var(--text-primary); font-weight: 500; }
  `],
})
export class BreadcrumbsComponent {
  @Input() items: BreadcrumbItem[] = [];
}
