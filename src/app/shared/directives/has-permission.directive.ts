import { Directive, Input, OnInit, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Permission } from '../../core/constants/permission.constants';

/**
 * HasPermissionDirective — structural directive for permission-based UI rendering.
 *
 * USAGE:
 *   <button *hasPermission="'Medicine.Create'">Add Medicine</button>
 *   <div *hasPermission="'Reports.Read'">Report content</div>
 *
 * WHY STRUCTURAL DIRECTIVE?
 *   Unlike ngIf with a boolean expression, this directive encapsulates the
 *   permission check logic. No component needs to know about AuthService.
 *   Permission names are verified at the directive level.
 *
 * BEHAVIOR:
 *   - If user has the required permission → render the element
 *   - If not → remove the element from the DOM entirely (not just hidden)
 *
 * IMPORTANT:
 *   This is a UX-level check only. The backend enforces actual authorization.
 *   Never rely solely on frontend permission checks for security.
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true,
})
export class HasPermissionDirective implements OnInit {
  @Input({ required: true }) hasPermission!: Permission;

  private readonly authService = inject(AuthService);
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);

  ngOnInit(): void {
    if (this.authService.hasPermission(this.hasPermission)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}
