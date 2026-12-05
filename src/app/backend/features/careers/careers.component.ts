import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';
import { ConfirmDialogService } from '../../shared/confirm-dialog.service';

interface JobOpening {
  id: number;
  title: string;
  department: string;
  location: string;
  open: boolean;
}

const INITIAL_JOBS: JobOpening[] = [
  { id: 1, title: 'Senior Angular Developer', department: 'Engineering', location: 'Remote', open: true },
  { id: 2, title: 'Cloud Solutions Architect', department: 'Infrastructure', location: 'Bengaluru', open: true },
  { id: 3, title: 'UI/UX Product Designer', department: 'Design', location: 'Hybrid', open: false },
];

@Component({
  selector: 'app-careers',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './careers.component.html',
  styleUrl: './careers.component.scss',
})
export class CareersComponent {
  private theme = inject(AdminThemeService);
  private toast = inject(AdminToastService);
  private confirmDialog = inject(ConfirmDialogService);
  breadcrumbs = ['Dashboard', 'Website Pages', 'Careers'];
  jobs = signal<JobOpening[]>(INITIAL_JOBS);

  showForm = signal(false);
  newTitle = signal('');
  newDepartment = signal('');
  newLocation = signal('Remote');

  filteredJobs = computed(() => {
    const q = this.theme.searchQuery().trim().toLowerCase();
    return q
      ? this.jobs().filter(
          j =>
            j.title.toLowerCase().includes(q) ||
            j.department.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q)
        )
      : this.jobs();
  });

  addJob() {
    const title = this.newTitle().trim();
    const department = this.newDepartment().trim();
    const location = this.newLocation().trim();
    if (!title || !department) return;
    const id = Math.max(0, ...this.jobs().map(j => j.id)) + 1;
    this.jobs.update(list => [{ id, title, department, location: location || 'Remote', open: true }, ...list]);
    this.newTitle.set('');
    this.newDepartment.set('');
    this.newLocation.set('Remote');
    this.showForm.set(false);
    this.toast.success(`Job opening "${title}" posted.`);
  }

  toggleOpen(id: number) {
    this.jobs.update(list => list.map(j => (j.id === id ? { ...j, open: !j.open } : j)));
    this.toast.info('Job status updated.');
  }

  removeJob(id: number) {
    const target = this.jobs().find(j => j.id === id);
    this.confirmDialog
      .confirmDelete({
        title: 'Delete Job Opening',
        message: 'Are you sure you want to remove this job opening?',
        itemName: target?.title,
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.jobs.update(list => list.filter(j => j.id !== id));
        this.toast.success('Job opening removed.');
      });
  }
}
