import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { LucideSearch, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [ReactiveFormsModule, LucideSearch, LucideX],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="search-input-wrapper" [class.search-input-wrapper--focused]="isFocused()">
      <svg lucideSearch class="search-icon" [size]="16"></svg>
      <input
        type="text"
        [formControl]="control"
        [placeholder]="placeholder"
        (focus)="isFocused.set(true)"
        (blur)="isFocused.set(false)"
        (input)="onInput($event)"
        class="search-input"
        [attr.aria-label]="placeholder"
      />
      @if (control.value) {
        <button
          type="button"
          class="clear-btn"
          (click)="clear()"
          aria-label="Clear search"
        >
          <svg lucideX [size]="14"></svg>
        </button>
      }
    </div>
  `,
  styles: [`
    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-md);
      padding: 0 0.75rem;
      min-height: 2.375rem;
      width: 100%;
      transition: var(--transition-fast);

      &:hover {
        border-color: var(--border-strong);
      }
    }

    .search-input-wrapper--focused {
      border-color: var(--color-brand-500) !important;
      box-shadow: 0 0 0 3px rgba(51, 153, 240, 0.12) !important;
    }

    .search-icon {
      color: var(--text-muted);
      flex-shrink: 0;
      margin-right: 0.5rem;
    }

    .search-input {
      flex: 1;
      border: none;
      background: none;
      outline: none;
      font-size: 0.875rem;
      color: var(--text-primary);
      min-width: 0;

      &::placeholder {
        color: var(--text-muted);
      }
    }

    .clear-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      background: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 2px;
      border-radius: 4px;
      transition: color 150ms;

      &:hover {
        color: var(--text-primary);
      }
    }
  `],
})
export class SearchInputComponent implements OnInit {
  @Input() placeholder = 'Search...';
  @Input() debounceMs = 150;
  @Input() initialValue = '';
  @Output() searchChange = new EventEmitter<string>();

  protected readonly control = new FormControl('', { nonNullable: true });
  protected readonly isFocused = signal(false);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    if (this.initialValue) {
      this.control.setValue(this.initialValue, { emitEvent: false });
    }

    this.control.valueChanges
      .pipe(
        debounceTime(this.debounceMs),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(val => {
        this.searchChange.emit(val.trim());
      });
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    if (val === '') {
      this.searchChange.emit('');
    }
  }

  clear(): void {
    this.control.setValue('');
    this.searchChange.emit('');
  }
}
