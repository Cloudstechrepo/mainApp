import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { AdminToastComponent, AdminToastData } from '../layout/admin-toast/admin-toast.component';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

@Injectable({ providedIn: 'root' })
export class AdminToastService {
  private readonly snackBar = inject(MatSnackBar);

  private open(message: string, tone: ToastTone, duration = 3500, title?: string) {
    const config: MatSnackBarConfig<AdminToastData> = {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['adm-toast', `adm-toast-${tone}`],
      data: { message, tone, title },
    };
    this.snackBar.openFromComponent(AdminToastComponent, config);
  }

  success(message: string, duration = 3000, title?: string) {
    this.open(message, 'success', duration, title);
  }

  error(message: string, duration = 4500, title?: string) {
    this.open(message, 'error', duration, title);
  }

  info(message: string, duration = 3500, title?: string) {
    this.open(message, 'info', duration, title);
  }

  warning(message: string, duration = 4000, title?: string) {
    this.open(message, 'warning', duration, title);
  }
}
