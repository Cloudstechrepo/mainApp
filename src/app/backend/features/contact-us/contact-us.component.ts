import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AdminToastService } from '../../core/admin-toast.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  resolved: boolean;
}

const INITIAL_INQUIRIES: ContactInquiry[] = [
  { id: 1, name: 'Karan Mehta', email: 'karan@acme.io', subject: 'Cloud Migration Consultation', resolved: false },
  { id: 2, name: 'Sneha Rao', email: 'sneha@orbittech.in', subject: 'Enterprise Licensing Inquiry', resolved: true },
  { id: 3, name: 'David Lin', email: 'david.lin@nova.co', subject: 'Partnership Request', resolved: false },
];

@Component({
  selector: 'app-contact-us',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.scss',
})
export class ContactUsComponent {
  private toast = inject(AdminToastService);
  breadcrumbs = ['Dashboard', 'Website Pages', 'Contact Us'];

  email = signal('contact@cloudstech.com');
  phone = signal('+91 98765 43210');
  address = signal('Bengaluru, Karnataka, India');
  saved = signal('');

  inquiries = signal<ContactInquiry[]>(INITIAL_INQUIRIES);

  saveContactInfo() {
    const msg = 'Contact settings saved.';
    this.saved.set(msg);
    this.toast.success(msg);
    setTimeout(() => this.saved.set(''), 3000);
  }

  toggleResolved(id: number) {
    this.inquiries.update(list => list.map(i => (i.id === id ? { ...i, resolved: !i.resolved } : i)));
    this.toast.info('Inquiry status updated.');
  }
}
