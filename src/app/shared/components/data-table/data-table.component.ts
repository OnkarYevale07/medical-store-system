import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideArrowUpDown,
  LucideArrowUp,
  LucideArrowDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronsLeft,
  LucideChevronsRight,
} from '@lucide/angular';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../loading-skeleton/loading-skeleton.component';

export type ColumnAlign = 'left' | 'center' | 'right';

export interface ColumnDef<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  align?: ColumnAlign;
  width?: string;
  cellClass?: string;
  formatter?: (val: unknown, item: T) => string;
}

export interface SortState {
  column: string;
  direction: 'asc' | 'desc' | 'none';
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    LucideArrowUpDown,
    LucideArrowUp,
    LucideArrowDown,
    LucideChevronLeft,
    LucideChevronRight,
    LucideChevronsLeft,
    LucideChevronsRight,
    EmptyStateComponent,
    LoadingSkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="data-table-container">

      <!-- Table Wrapper -->
      <div class="data-table-scroll">
        <table class="table" [class.data-table--loading]="loading">
          <thead>
            <tr>
              @for (col of columns; track col.key) {
                <th
                  [style.width]="col.width"
                  [class]="'text-' + (col.align || 'left')"
                  [class.data-table-th--sortable]="col.sortable"
                  (click)="onSort(col)"
                >
                  <div class="th-content" [class]="'justify-' + (col.align === 'right' ? 'end' : col.align === 'center' ? 'center' : 'start')">
                    <span>{{ col.label }}</span>
                    @if (col.sortable) {
                      <span class="sort-icon">
                        @if (sort().column === col.key && sort().direction === 'asc') {
                          <svg lucideArrowUp [size]="14"></svg>
                        } @else if (sort().column === col.key && sort().direction === 'desc') {
                          <svg lucideArrowDown [size]="14"></svg>
                        } @else {
                          <svg lucideArrowUpDown [size]="13" class="text-muted opacity-50"></svg>
                        }
                      </span>
                    }
                  </div>
                </th>
              }
              @if (actionTemplate) {
                <th class="text-right" style="width: 100px;">Actions</th>
              }
            </tr>
          </thead>

          <tbody>
            @if (loading) {
              @for (s of [1, 2, 3, 4, 5]; track s) {
                <tr>
                  @for (col of columns; track col.key) {
                    <td>
                      <app-loading-skeleton height="1rem" />
                    </td>
                  }
                  @if (actionTemplate) {
                    <td class="text-right">
                      <app-loading-skeleton height="1rem" width="60px" />
                    </td>
                  }
                </tr>
              }
            } @else if (paginatedData().length === 0) {
              <tr>
                <td [attr.colspan]="columns.length + (actionTemplate ? 1 : 0)" class="p-0 border-0">
                  <app-empty-state [title]="emptyTitle" [description]="emptyDescription" />
                </td>
              </tr>
            } @else {
              @for (item of paginatedData(); track trackByFn(item)) {
                <tr (click)="rowClick.emit(item)" [class.cursor-pointer]="rowClick.observed">
                  @for (col of columns; track col.key) {
                    <td [class]="'text-' + (col.align || 'left') + ' ' + (col.cellClass || '')">
                      @if (cellTemplate) {
                        <ng-container *ngTemplateOutlet="cellTemplate; context: { $implicit: item, column: col, value: getVal(item, col.key) }" />
                      } @else if (col.formatter) {
                        {{ col.formatter(getVal(item, col.key), item) }}
                      } @else {
                        {{ getVal(item, col.key) }}
                      }
                    </td>
                  }
                  @if (actionTemplate) {
                    <td class="text-right" (click)="$event.stopPropagation()">
                      <ng-container *ngTemplateOutlet="actionTemplate; context: { $implicit: item }" />
                    </td>
                  }
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      @if (showPagination && totalItems() > 0) {
        <div class="data-table-pagination">
          <div class="pagination-info">
            Showing
            <span class="font-semibold">{{ startIndex() + 1 }}</span>
            to
            <span class="font-semibold">{{ endIndex() }}</span>
            of
            <span class="font-semibold">{{ totalItems() }}</span>
            entries
          </div>

          <div class="pagination-controls">
            <!-- Page Size -->
            <div class="page-size-selector">
              <span class="text-xs text-muted">Rows:</span>
              <select
                class="select select-sm"
                [value]="pageSize()"
                (change)="onPageSizeChange($event)"
              >
                @for (size of pageSizeOptions; track size) {
                  <option [value]="size">{{ size }}</option>
                }
              </select>
            </div>

            <!-- Page Buttons -->
            <div class="pagination-buttons">
              <button
                type="button"
                class="btn btn-icon btn-sm btn-secondary"
                [disabled]="currentPage() === 1"
                (click)="setPage(1)"
                title="First page"
              >
                <svg lucideChevronsLeft [size]="14"></svg>
              </button>
              <button
                type="button"
                class="btn btn-icon btn-sm btn-secondary"
                [disabled]="currentPage() === 1"
                (click)="setPage(currentPage() - 1)"
                title="Previous page"
              >
                <svg lucideChevronLeft [size]="14"></svg>
              </button>

              <span class="page-indicator">
                Page {{ currentPage() }} of {{ totalPages() }}
              </span>

              <button
                type="button"
                class="btn btn-icon btn-sm btn-secondary"
                [disabled]="currentPage() >= totalPages()"
                (click)="setPage(currentPage() + 1)"
                title="Next page"
              >
                <svg lucideChevronRight [size]="14"></svg>
              </button>
              <button
                type="button"
                class="btn btn-icon btn-sm btn-secondary"
                [disabled]="currentPage() >= totalPages()"
                (click)="setPage(totalPages())"
                title="Last page"
              >
                <svg lucideChevronsRight [size]="14"></svg>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .data-table-container {
      display: flex;
      flex-direction: column;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .data-table-scroll {
      overflow-x: auto;
      width: 100%;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;

      th {
        background-color: var(--bg-subtle);
        color: var(--text-muted);
        font-weight: 600;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--border-default);
        white-space: nowrap;
        user-select: none;
      }

      td {
        padding: 0.875rem 1rem;
        border-bottom: 1px solid var(--border-subtle);
        color: var(--text-primary);
        vertical-align: middle;
      }

      tbody tr:last-child td {
        border-bottom: none;
      }

      tbody tr:hover {
        background-color: var(--bg-subtle);
      }
    }

    .data-table-th--sortable {
      cursor: pointer;

      &:hover {
        background-color: var(--bg-muted);
        color: var(--text-primary);
      }
    }

    .th-content {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .sort-icon {
      display: inline-flex;
      align-items: center;
      color: var(--color-brand-600);
    }

    .opacity-50 {
      opacity: 0.5;
    }

    .data-table-pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      border-top: 1px solid var(--border-default);
      background-color: var(--bg-surface);
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .pagination-info {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .page-size-selector {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .select-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      border-radius: var(--radius-sm);
      height: 28px;
    }

    .pagination-buttons {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .page-indicator {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      padding: 0 0.5rem;
      white-space: nowrap;
    }

    .btn-icon {
      width: 28px;
      height: 28px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);
    }

    .font-semibold {
      font-weight: 600;
      color: var(--text-primary);
    }

    .justify-start  { justify-content: flex-start; }
    .justify-center { justify-content: center; }
    .justify-end    { justify-content: flex-end; }
    .text-left      { text-align: left; }
    .text-center    { text-align: center; }
    .text-right     { text-align: right; }
    .cursor-pointer { cursor: pointer; }
    .p-0 { padding: 0 !important; }
    .border-0 { border: none !important; }
  `],
})
export class DataTableComponent<T extends { id?: number | string }> {
  @Input({ required: true }) columns: ColumnDef<T>[] = [];
  
  protected readonly dataSignal = signal<T[]>([]);

  @Input() set data(val: T[]) {
    this.dataSignal.set(val || []);
    // Reset to page 1 whenever input array changes (e.g. search, filter)
    this.currentPage.set(1);
  }
  get data(): T[] {
    return this.dataSignal();
  }

  @Input() loading = false;
  @Input() showPagination = true;
  @Input() pageSizeOptions = [10, 25, 50];
  @Input() initialPageSize = 10;
  @Input() emptyTitle = 'No data available';
  @Input() emptyDescription = 'No records match your search or filter.';

  @Output() rowClick = new EventEmitter<T>();

  @ContentChild('cellTemplate') cellTemplate?: TemplateRef<{ $implicit: T; column: ColumnDef<T>; value: unknown }>;
  @ContentChild('actionTemplate') actionTemplate?: TemplateRef<{ $implicit: T }>;

  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(this.initialPageSize);
  protected readonly sort = signal<SortState>({ column: '', direction: 'none' });

  protected readonly sortedData = computed(() => {
    const raw = [...this.dataSignal()];
    const s = this.sort();

    if (s.direction === 'none' || !s.column) {
      return raw;
    }

    return raw.sort((a, b) => {
      const valA = this.getVal(a, s.column);
      const valB = this.getVal(b, s.column);

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      const comp = valA < valB ? -1 : 1;
      return s.direction === 'asc' ? comp : -comp;
    });
  });

  protected readonly totalItems = computed(() => this.sortedData().length);

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );

  protected readonly startIndex = computed(() => (this.currentPage() - 1) * this.pageSize());

  protected readonly endIndex = computed(() =>
    Math.min(this.startIndex() + this.pageSize(), this.totalItems())
  );

  protected readonly paginatedData = computed(() => {
    if (!this.showPagination) return this.sortedData();
    return this.sortedData().slice(this.startIndex(), this.endIndex());
  });

  onSort(col: ColumnDef<T>): void {
    if (!col.sortable) return;
    const current = this.sort();
    const key = String(col.key);

    if (current.column !== key) {
      this.sort.set({ column: key, direction: 'asc' });
    } else if (current.direction === 'asc') {
      this.sort.set({ column: key, direction: 'desc' });
    } else {
      this.sort.set({ column: '', direction: 'none' });
    }
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  onPageSizeChange(e: Event): void {
    const val = Number((e.target as HTMLSelectElement).value);
    this.pageSize.set(val);
    this.currentPage.set(1);
  }

  trackByFn(item: T): unknown {
    return item.id ?? item;
  }

  getVal(item: T, key: keyof T | string): unknown {
    return (item as Record<string, unknown>)[key as string];
  }
}
