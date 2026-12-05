import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import {
  ConfirmDeleteData,
  ConfirmDeleteDialogComponent,
} from './confirm-delete-dialog/confirm-delete-dialog.component';
import {
  ImagePreviewData,
  ImagePreviewDialogComponent,
} from './image-preview-dialog/image-preview-dialog.component';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly dialog = inject(MatDialog);

  confirmDelete(data: ConfirmDeleteData = {}): Observable<boolean> {
    return this.dialog
      .open<ConfirmDeleteDialogComponent, ConfirmDeleteData, boolean>(
        ConfirmDeleteDialogComponent,
        {
          width: '400px',
          maxWidth: '92vw',
          autoFocus: 'dialog',
          data,
        }
      )
      .afterClosed()
      .pipe(map(confirmed => Boolean(confirmed)));
  }

  openImagePreview(imageUrl: string, title?: string) {
    if (!imageUrl) return;
    this.dialog.open<ImagePreviewDialogComponent, ImagePreviewData>(
      ImagePreviewDialogComponent,
      {
        maxWidth: '90vw',
        width: '560px',
        data: { imageUrl, title },
      }
    );
  }
}
