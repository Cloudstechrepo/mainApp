import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AdminToastService } from '../../core/admin-toast.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

@Component({
  selector: 'app-vision',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './vision.component.html',
  styleUrl: './vision.component.scss',
})
export class VisionComponent {
  private toast = inject(AdminToastService);
  breadcrumbs = ['Dashboard', 'Website Pages', 'Vision'];
  title = signal('Our Vision');
  statement = signal(
    'To become the most trusted technology partner enabling intelligent, resilient, and sustainable cloud ecosystems worldwide.'
  );
  pillars = signal('Cloud-Native Innovation, Security by Design, Customer-First Delivery');
  saved = signal('');

  save() {
    const msg = 'Vision content saved.';
    this.saved.set(msg);
    this.toast.success(msg);
    setTimeout(() => this.saved.set(''), 3000);
  }
}
