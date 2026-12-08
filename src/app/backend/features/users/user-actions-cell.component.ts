import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import type { AdminUser } from './users.component';

export interface UserActionsParams extends ICellRendererParams<AdminUser> {
  onEdit?: (row: AdminUser) => void;
  onDelete?: (row: AdminUser) => void;
}

@Component({
  selector: 'app-user-actions-cell',
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="cell-actions">
      <button
        mat-icon-button
        type="button"
        class="act-edit"
        matTooltip="Edit user"
        aria-label="Edit user"
        (click)="handleEdit()">
        <mat-icon>edit</mat-icon>
      </button>
      <button
        mat-icon-button
        type="button"
        class="act-delete"
        matTooltip="Remove user"
        aria-label="Remove user"
        (click)="handleDelete()">
        <mat-icon>delete_outline</mat-icon>
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      width: 100%;
      height: 100%;
    }
    .cell-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 2px;
      width: 100%;
      height: 100%;
    }
    button[mat-icon-button] {
      --mat-icon-button-state-layer-size: 32px;
      --mdc-icon-button-state-layer-size: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      line-height: 1;
    }
    mat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      width: 18px;
      height: 18px;
      line-height: 18px;
    }
    .act-edit {
      color: var(--adm-accent, #147be6);
    }
    .act-delete {
      color: var(--adm-danger, #d1293d);
    }
  `,
})
export class UserActionsCellComponent implements ICellRendererAngularComp {
  private params!: UserActionsParams;

  agInit(params: UserActionsParams): void {
    this.params = params;
  }

  refresh(params: UserActionsParams): boolean {
    this.params = params;
    return true;
  }

  handleEdit() {
    if (this.params.data) {
      this.params.onEdit?.(this.params.data);
    }
  }

  handleDelete() {
    if (this.params.data) {
      this.params.onDelete?.(this.params.data);
    }
  }
}
