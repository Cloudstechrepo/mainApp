import { Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminLoaderService } from '../../core/admin-loader.service';

@Component({
  selector: 'app-admin-loader',
  imports: [MatProgressBarModule, MatProgressSpinnerModule],
  templateUrl: './admin-loader.component.html',
  styleUrl: './admin-loader.component.scss',
})
export class AdminLoaderComponent {
  readonly loader = inject(AdminLoaderService);
}
