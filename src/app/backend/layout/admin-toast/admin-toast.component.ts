import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import type { ToastTone } from '../../core/admin-toast.service';

export interface AdminToastData {
  message: string;
  tone: ToastTone;
  title?: string;
}

const TONE_META: Record<ToastTone, { title: string; icon: string }> = {
  success: { title: 'Success', icon: 'check_circle' },
  error: { title: 'Error', icon: 'error' },
  warning: { title: 'Warning', icon: 'warning' },
  info: { title: 'Notice', icon: 'info' },
};

@Component({
  selector: 'app-admin-toast',
  imports: [MatIconModule],
  templateUrl: './admin-toast.component.html',
  styleUrl: './admin-toast.component.scss',
})
export class AdminToastComponent {
  readonly data = inject<AdminToastData>(MAT_SNACK_BAR_DATA);
  private readonly snackRef = inject(MatSnackBarRef<AdminToastComponent>);

  get meta() {
    return TONE_META[this.data.tone];
  }

  dismiss() {
    this.snackRef.dismiss();
  }
}
