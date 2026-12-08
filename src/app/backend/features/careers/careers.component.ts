import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AgGridAngular } from 'ag-grid-angular';
import {
  AllCommunityModule,
  CellClickedEvent,
  ColDef,
  GridApi,
  GridReadyEvent,
  ModuleRegistry,
  colorSchemeDarkBlue,
  colorSchemeLight,
  themeQuartz,
} from 'ag-grid-community';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { ConfirmDialogService } from '../../shared/confirm-dialog.service';
import { CareerActionsCellComponent } from './career-actions-cell.component';

ModuleRegistry.registerModules([AllCommunityModule]);

export type JobType = 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship';

export interface JobOpening {
  id: number;
  title: string;
  department: string;
  location: string;
  jobType: JobType;
  experience: string;
  description: string;
  open: boolean;
}

const INITIAL_JOBS: JobOpening[] = [
  {
    id: 1,
    title: 'Senior Angular Developer',
    department: 'Engineering',
    location: 'Remote',
    jobType: 'Full-Time',
    experience: '4-6 Years',
    description: 'Build scalable Angular applications, reusable UI architectures, and clean REST integrations.',
    open: true,
  },
  {
    id: 2,
    title: 'Cloud Solutions Architect',
    department: 'Infrastructure',
    location: 'Bengaluru',
    jobType: 'Full-Time',
    experience: '5+ Years',
    description: 'Design resilient cloud-native infrastructures, CI/CD automation, and multi-region deployments.',
    open: true,
  },
  {
    id: 3,
    title: 'UI/UX Product Designer',
    department: 'Design',
    location: 'Hybrid',
    jobType: 'Full-Time',
    experience: '2-4 Years',
    description: 'Craft intuitive enterprise web interfaces, design systems, and interactive user journeys.',
    open: false,
  },
];

@Component({
  selector: 'app-careers',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    AgGridAngular,
    PageHeaderComponent,
  ],
  templateUrl: './careers.component.html',
  styleUrl: './careers.component.scss',
})
export class CareersComponent {
  private readonly fb = inject(FormBuilder);
  readonly theme = inject(AdminThemeService);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  private gridApi: GridApi<JobOpening> | null = null;

  breadcrumbs = ['Dashboard', 'Website Pages', 'Careers'];
  jobs = signal<JobOpening[]>(INITIAL_JOBS);
  showForm = signal(true);
  editingId = signal<number | null>(null);
  jobTypes: JobType[] = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];

  readonly gridTheme = computed(() => {
    const scheme = this.theme.mode() === 'dark' ? colorSchemeDarkBlue : colorSchemeLight;
    return themeQuartz.withPart(scheme).withParams({
      headerFontSize: 14,
      headerFontWeight: 400,
      cellFontSize: 12,
    });
  });

  careerForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    department: ['', [Validators.required, Validators.maxLength(80)]],
    location: ['Remote', [Validators.required, Validators.maxLength(80)]],
    jobType: ['Full-Time' as JobType, [Validators.required]],
    experience: ['', [Validators.required, Validators.maxLength(60)]],
    description: ['', [Validators.required]],
    open: [true],
  });

  defaultColDef: ColDef<JobOpening> = {
    sortable: true,
    filter: true,
    floatingFilter: true,
    resizable: true,
    flex: 1,
    minWidth: 130,
  };

  colDefs: ColDef<JobOpening>[] = [
    { field: 'title', headerName: 'Job Role', minWidth: 180 },
    { field: 'department', headerName: 'Department', minWidth: 140 },
    { field: 'location', headerName: 'Location', minWidth: 120 },
    { field: 'jobType', headerName: 'Job Type', minWidth: 120 },
    { field: 'experience', headerName: 'Experience', minWidth: 120 },
    { field: 'description', headerName: 'Job Description', flex: 1.6, minWidth: 220 },
    {
      field: 'open',
      headerName: 'Status',
      width: 120,
      minWidth: 110,
      maxWidth: 130,
      flex: 0,
      filter: false,
      floatingFilter: false,
      cellRenderer: (params: { value?: boolean }) => {
        const isOpen = Boolean(params.value);
        const bg = isOpen ? 'rgba(15, 138, 79, 0.1)' : 'rgba(100, 116, 139, 0.12)';
        const border = isOpen ? 'rgba(15, 138, 79, 0.35)' : 'rgba(100, 116, 139, 0.3)';
        const color = isOpen ? '#0f8a4f' : '#64748b';
        const label = isOpen ? 'Open' : 'Closed';
        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span title="Click to toggle status" style="cursor:pointer;padding:2px 11px;border-radius:999px;font-size:12px;font-weight:500;background:${bg};border:1px solid ${border};color:${color};line-height:1.5;">
              ${label}
            </span>
          </div>
        `;
      },
    },
    {
      headerName: 'Actions',
      colId: 'actions',
      width: 110,
      minWidth: 110,
      maxWidth: 120,
      flex: 0,
      sortable: false,
      filter: false,
      floatingFilter: false,
      pinned: 'right',
      cellRenderer: CareerActionsCellComponent,
      cellRendererParams: {
        onEdit: (row: JobOpening) => this.startEdit(row),
        onDelete: (row: JobOpening) => this.removeJob(row),
      },
    },
  ];

  onGridReady(event: GridReadyEvent<JobOpening>) {
    this.gridApi = event.api;
  }

  onCellClicked(event: CellClickedEvent<JobOpening>) {
    if (event.colDef.field === 'open' && event.data) {
      this.toggleOpen(event.data.id);
    }
  }

  submitForm() {
    if (this.careerForm.invalid) {
      this.careerForm.markAllAsTouched();
      this.toast.warning('Please fill in all required career fields.');
      return;
    }

    const value = this.careerForm.getRawValue();
    const id = this.editingId();

    if (id !== null) {
      this.jobs.update(list => list.map(j => (j.id === id ? { id, ...value } : j)));
      this.toast.success(`Job opening "${value.title}" updated.`);
    } else {
      const nextId = Math.max(0, ...this.jobs().map(j => j.id)) + 1;
      this.jobs.update(list => [{ id: nextId, ...value }, ...list]);
      this.toast.success(`Job opening "${value.title}" posted.`);
    }
    this.resetForm();
  }

  startEdit(row: JobOpening) {
    this.showForm.set(true);
    this.editingId.set(row.id);
    this.careerForm.patchValue({
      title: row.title,
      department: row.department,
      location: row.location,
      jobType: row.jobType,
      experience: row.experience,
      description: row.description,
      open: row.open,
    });
  }

  toggleOpen(id: number) {
    this.jobs.update(list => list.map(j => (j.id === id ? { ...j, open: !j.open } : j)));
    this.toast.info('Job status updated.');
  }

  removeJob(row: JobOpening) {
    this.confirmDialog
      .confirmDelete({
        title: 'Delete Job Opening',
        message: 'Are you sure you want to remove this job opening?',
        itemName: row.title,
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.jobs.update(list => list.filter(j => j.id !== row.id));
        if (this.editingId() === row.id) {
          this.resetForm();
        }
        this.toast.success(`Job opening "${row.title}" removed.`);
      });
  }

  resetForm() {
    this.editingId.set(null);
    this.careerForm.reset({
      title: '',
      department: '',
      location: 'Remote',
      jobType: 'Full-Time',
      experience: '',
      description: '',
      open: true,
    });
  }

  clearFilters() {
    this.gridApi?.setFilterModel(null);
    this.theme.searchQuery.set('');
  }
}
