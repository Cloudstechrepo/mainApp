import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { ServiceRecord } from './our-services-data.service';

export interface ServiceActionsParams extends ICellRendererParams<ServiceRecord> {
  onEdit?: (row: ServiceRecord) => void;
  onDelete?: (row: ServiceRecord) => void;
}

@Component({
  selector: 'app-service-actions-cell',
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="cell-actions">
      <button
        mat-icon-button
        type="button"
        class="act-edit"
        matTooltip="Edit service"
        aria-label="Edit service"
        (click)="handleEdit()">
        <mat-icon>edit</mat-icon>
      </button>
      <button
        mat-icon-button
        type="button"
        class="act-delete"
        matTooltip="Delete service"
        aria-label="Delete service"
        (click)="handleDelete()">
        <mat-icon>delete_outline</mat-icon>
      </button>
    </div>
  `,
  styles: `
    .cell-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      height: 100%;
    }
    button {
      width: 32px;
      height: 32px;
      padding: 4px;
    }
    mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .act-edit {
      color: var(--adm-accent, #147be6);
    }
    .act-delete {
      color: var(--adm-danger, #d1293d);
    }
  `,
})
export class ServiceActionsCellComponent implements ICellRendererAngularComp {
  private params!: ServiceActionsParams;

  agInit(params: ServiceActionsParams): void {
    this.params = params;
  }

  refresh(params: ServiceActionsParams): boolean {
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
