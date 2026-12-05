import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AdminToastService } from '../../core/admin-toast.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

@Component({
  selector: 'app-mission',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './mission.component.html',
  styleUrl: './mission.component.scss',
})
export class MissionComponent {
  private toast = inject(AdminToastService);
  breadcrumbs = ['Dashboard', 'Website Pages', 'Mission'];
  title = signal('Our Mission');
  focus = signal('Digital Transformation & Cloud Automation');
  statement = signal(
    'We empower organizations to accelerate digital transformation through dependable engineering, transparent collaboration, and measurable outcomes.'
  );
  saved = signal('');

  save() {
    const msg = 'Mission content saved.';
    this.saved.set(msg);
    this.toast.success(msg);
    setTimeout(() => this.saved.set(''), 3000);
  }
}
