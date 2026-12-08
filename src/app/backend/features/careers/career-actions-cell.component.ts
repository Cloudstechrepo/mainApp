import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import type { JobOpening } from './careers.component';

export interface CareerActionsParams extends ICellRendererParams<JobOpening> {
  onEdit?: (row: JobOpening) => void;
  onDelete?: (row: JobOpening) => void;
}

@Component({
  selector: 'app-career-actions-cell',
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="cell-actions">
      <button
        mat-icon-button
        type="button"
        class="act-edit"
        matTooltip="Edit opening"
        aria-label="Edit opening"
        (click)="handleEdit()">
        <mat-icon>edit</mat-icon>
      </button>
      <button
        mat-icon-button
        type="button"
        class="act-delete"
        matTooltip="Delete opening"
        aria-label="Delete opening"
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
export class CareerActionsCellComponent implements ICellRendererAngularComp {
  private params!: CareerActionsParams;

  agInit(params: CareerActionsParams): void {
    this.params = params;
  }

  refresh(params: CareerActionsParams): boolean {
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
