import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminToastService } from '../../../core/admin-toast.service';
import { CloudinaryUploadService } from '../../../core/cloudinary-upload.service';
import { ConfirmDialogService } from '../../../shared/confirm-dialog.service';

@Component({
  selector: 'app-home-about-section',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './about-section.component.html',
  styleUrl: './about-section.component.scss',
})
export class AboutSectionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly cloudinary = inject(CloudinaryUploadService);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  uploadingImage = signal(false);
  uploadedImageUrl = signal('Circular_Corporate_Team_Meeting.png');

  aboutForm = this.fb.nonNullable.group({
    titleDark: ['About Our', [Validators.required]],
    titleAccent: ['Organization', [Validators.required]],
    imageAlt: ['CloudsTech team meeting', [Validators.required]],
    image: ['Circular_Corporate_Team_Meeting.png', [Validators.required]],
    description: [
      'Cloudstech is an emerging IT and software development company committed to delivering innovative, reliable, and scalable technology solutions to businesses in India and across international markets.',
      [Validators.required],
    ],
  });

  onImageSelected(event: Event, input: HTMLInputElement) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.uploadingImage.set(true);
    this.cloudinary.uploadImage(file, 'Cloudstech/home-about').subscribe({
      next: res => {
        const url = res.secure_url || res.url;
        this.aboutForm.controls.image.setValue(url);
        this.uploadedImageUrl.set(url);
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
    this.aboutForm.controls.image.setValue('');
    this.aboutForm.controls.image.markAsTouched();
    this.uploadedImageUrl.set('');
    if (input) input.value = '';
  }

  openPreview() {
    const url = this.uploadedImageUrl();
    if (url) {
      this.confirmDialog.openImagePreview(url, 'Home About Section Image');
    }
  }

  saveAboutSection() {
    if (this.aboutForm.invalid) {
      this.aboutForm.markAllAsTouched();
      this.toast.warning('Please fill in all required About Section fields.');
      return;
    }

    this.toast.success('Home About Section saved.');
  }
}
