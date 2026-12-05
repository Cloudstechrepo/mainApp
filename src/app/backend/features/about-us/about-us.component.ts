import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AdminToastService } from '../../core/admin-toast.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

@Component({
  selector: 'app-about-us',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.scss',
})
export class AboutUsComponent {
  private toast = inject(AdminToastService);
  breadcrumbs = ['Dashboard', 'Website Pages', 'About Us'];
  heading = signal('About CloudsTech');
  tagline = signal('Empowering enterprises with modern cloud and AI engineering.');
  summary = signal(
    'CloudsTech delivers scalable cloud architectures, data platforms, and reliable software engineering tailored for growing teams.'
  );
  published = signal(true);
  saved = signal('');

  save() {
    const msg = 'About Us content saved.';
    this.saved.set(msg);
    this.toast.success(msg);
    setTimeout(() => this.saved.set(''), 3000);
  }
}
