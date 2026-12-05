import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface ImagePreviewData {
  imageUrl: string;
  title?: string;
}

@Component({
  selector: 'app-image-preview-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="preview-dialog">
      <div class="preview-head">
        <h3>{{ data.title || 'Image Preview' }}</h3>
        <button mat-icon-button type="button" mat-dialog-close aria-label="Close preview">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="preview-body">
        <img [src]="data.imageUrl" [alt]="data.title || 'Preview'" />
      </div>
    </div>
  `,
  styles: `
    .preview-dialog {
      padding: 14px 16px 18px;
      background: var(--adm-surface, #ffffff);
      color: var(--adm-text, #333333);
    }

    .preview-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--adm-border, #e2e8f0);

      h3 {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
      }
    }

    .preview-body {
      display: flex;
      justify-content: center;
      align-items: center;
      max-height: 75vh;
      overflow: auto;

      img {
        max-width: 100%;
        max-height: 72vh;
        object-fit: contain;
        border-radius: 8px;
        border: 1px solid var(--adm-border, #e2e8f0);
      }
    }
  `,
})
export class ImagePreviewDialogComponent {
  readonly data = inject<ImagePreviewData>(MAT_DIALOG_DATA);
}
