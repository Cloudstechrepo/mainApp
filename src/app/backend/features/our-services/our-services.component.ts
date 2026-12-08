import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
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
import { CloudinaryUploadService } from '../../core/cloudinary-upload.service';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { ConfirmDialogService } from '../../shared/confirm-dialog.service';
import {
  OurServicesDataService,
  ServiceFormPayload,
  ServiceRecord,
} from './our-services-data.service';
import { ServiceActionsCellComponent } from './service-actions-cell.component';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-our-services',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    AgGridAngular,
    PageHeaderComponent,
  ],
  templateUrl: './our-services.component.html',
  styleUrl: './our-services.component.scss',
})
export class OurServicesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dataService = inject(OurServicesDataService);
  private readonly cloudinary = inject(CloudinaryUploadService);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  readonly theme = inject(AdminThemeService);

  private gridApi: GridApi<ServiceRecord> | null = null;
  private slugManuallyEdited = false;

  breadcrumbs = ['Dashboard', 'Website Pages', 'Our Services'];
  services = signal<ServiceRecord[]>([]);
  editingId = signal<string | number | null>(null);
  showForm = signal(true);
  uploadingImage = signal(false);
  uploadedImageUrl = signal('');

  readonly gridTheme = computed(() => {
    const scheme = this.theme.mode() === 'dark' ? colorSchemeDarkBlue : colorSchemeLight;
    return themeQuartz.withPart(scheme).withParams({
      headerFontSize: 14,
      headerFontWeight: 400,
      cellFontSize: 12,
    });
  });

  serviceForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.required]],
    slug: ['', [Validators.required, Validators.maxLength(140)]],
    serviceImage: ['', [Validators.required]],
  });

  defaultColDef: ColDef<ServiceRecord> = {
    sortable: true,
    filter: true,
    floatingFilter: true,
    resizable: true,
    flex: 1,
    minWidth: 140,
  };

  colDefs: ColDef<ServiceRecord>[] = [
    {
      field: 'name',
      headerName: 'Service Name',
      minWidth: 180,
    },
    {
      field: 'slug',
      headerName: 'Slug',
      minWidth: 150,
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1.4,
      minWidth: 210,
    },
    {
      field: 'serviceImage',
      headerName: 'Service Image',
      width: 130,
      minWidth: 120,
      maxWidth: 150,
      flex: 0,
      filter: false,
      floatingFilter: false,
      sortable: false,
      cellRenderer: (params: { value?: string }) => {
        const val = params.value ?? '';
        if (!val) return '';
        const escaped = this.escapeHtml(val);
        return `
          <div style="display:flex;align-items:center;justify-content:center;height:100%;">
            <img src="${escaped}" alt="Service image" title="Click to preview" style="width:34px;height:34px;border-radius:6px;object-fit:cover;border:1px solid #e2e8f0;cursor:pointer;" />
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
      cellRenderer: ServiceActionsCellComponent,
      cellRendererParams: {
        onEdit: (row: ServiceRecord) => this.startEdit(row),
        onDelete: (row: ServiceRecord) => this.deleteService(row),
      },
    },
  ];

  ngOnInit() {
    this.loadServices();
  }

  onGridReady(event: GridReadyEvent<ServiceRecord>) {
    this.gridApi = event.api;
  }

  onCellClicked(event: CellClickedEvent<ServiceRecord>) {
    if (event.colDef.field === 'serviceImage' && event.data?.serviceImage) {
      this.openPreview(event.data.serviceImage, event.data.name);
    }
  }

  openPreview(imageUrl: string, title?: string) {
    this.confirmDialog.openImagePreview(imageUrl, title);
  }

  loadServices() {
    this.dataService.getAllServices().subscribe({
      next: list => {
        this.services.set(list);
      },
      error: () => {
        // Error toast handled by authInterceptor
      },
    });
  }

  onNameInput() {
    if (this.editingId() !== null || this.slugManuallyEdited) return;
    const rawName = this.serviceForm.controls.name.value;
    const generated = rawName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    this.serviceForm.controls.slug.setValue(generated);
  }

  onSlugInput() {
    this.slugManuallyEdited = true;
  }

  onImageSelected(event: Event, input: HTMLInputElement) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.uploadingImage.set(true);
    this.cloudinary.uploadImage(file).subscribe({
      next: res => {
        const cdnUrl = res.secure_url || res.url;
        this.serviceForm.controls.serviceImage.setValue(cdnUrl);
        this.serviceForm.controls.serviceImage.markAsDirty();
        this.serviceForm.controls.serviceImage.markAsTouched();
        this.uploadedImageUrl.set(cdnUrl);
        this.uploadingImage.set(false);
        input.value = '';
      },
      error: () => {
        this.uploadingImage.set(false);
        input.value = '';
      },
    });
  }

  removeImage(input?: HTMLInputElement) {
    this.serviceForm.controls.serviceImage.setValue('');
    this.serviceForm.controls.serviceImage.markAsTouched();
    this.uploadedImageUrl.set('');
    if (input) {
      input.value = '';
    }
  }

  submitForm() {
    if (this.uploadingImage()) {
      this.toast.info('Please wait for image upload to finish.');
      return;
    }

    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      this.toast.warning('Please fill in all required service fields.');
      return;
    }

    const payload: ServiceFormPayload = this.serviceForm.getRawValue();
    const id = this.editingId();

    if (id !== null) {
      this.dataService.updateServiceById(id, payload).subscribe({
        next: () => {
          this.toast.success(`Service "${payload.name}" updated.`);
          this.resetForm();
          this.loadServices();
        },
      });
    } else {
      this.dataService.addNewService(payload).subscribe({
        next: () => {
          this.toast.success(`Service "${payload.name}" added.`);
          this.resetForm();
          this.loadServices();
        },
      });
    }
  }

  startEdit(row: ServiceRecord) {
    this.showForm.set(true);
    this.editingId.set(row.id);
    this.slugManuallyEdited = true;

    this.patchForm(row);
    this.dataService.getServiceById(row.id).subscribe({
      next: fresh => {
        if (fresh) this.patchForm(fresh);
      },
    });
  }

  deleteService(row: ServiceRecord) {
    this.confirmDialog
      .confirmDelete({
        title: 'Delete Service',
        message: 'Are you sure you want to delete this service? This action cannot be undone.',
        itemName: row.name,
      })
      .subscribe(confirmed => {
        if (!confirmed) return;

        this.dataService.deleteServiceById(row.id).subscribe({
          next: () => {
            this.services.update(list => list.filter(s => s.id !== row.id));
            if (this.editingId() === row.id) {
              this.resetForm();
            }
            this.toast.success(`Service "${row.name}" deleted.`);
          },
        });
      });
  }

  resetForm() {
    this.editingId.set(null);
    this.slugManuallyEdited = false;
    this.uploadedImageUrl.set('');
    this.serviceForm.reset({
      name: '',
      description: '',
      slug: '',
      serviceImage: '',
    });
  }

  clearFilters() {
    this.gridApi?.setFilterModel(null);
    this.theme.searchQuery.set('');
  }

  private patchForm(item: ServiceRecord) {
    const imgUrl = item.serviceImage ?? '';
    this.uploadedImageUrl.set(imgUrl);
    this.serviceForm.patchValue({
      name: item.name ?? '',
      description: item.description ?? '',
      slug: item.slug ?? '',
      serviceImage: imgUrl,
    });
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
