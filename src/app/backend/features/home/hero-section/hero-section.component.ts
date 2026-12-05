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

export interface HeroSlideItem {
  id: number;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
}

const INITIAL_SLIDES: HeroSlideItem[] = [
  {
    id: 1,
    eyebrow: 'Our Services',
    title: 'Artificial Intelligence',
    text: 'Artificial Intelligence Frameworks for Discovering, Innovating, and Optimizing',
    image: 'pexels-cesar-13990694.jpg',
    ctaLabel: 'Know More',
    ctaHref: '/our-services',
  },
  {
    id: 2,
    eyebrow: 'Our Services',
    title: 'Analytics',
    text: 'Our ecosystem is built on strong foundations of data and analytics strategy and insights',
    image: 'pexels-werner-pfennig-6950015.jpg',
    ctaLabel: 'Know More',
    ctaHref: '/our-services',
  },
  {
    id: 3,
    eyebrow: 'Our Services',
    title: 'Automation',
    text: 'Safe corporate automation in conjunction with process intelligence to increase efficiency',
    image: 'pexels-silverkblack-36733421.jpg',
    ctaLabel: 'Know More',
    ctaHref: '/our-services',
  },
];

@Component({
  selector: 'app-home-hero-section',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
})
export class HeroSectionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly cloudinary = inject(CloudinaryUploadService);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  slides = signal<HeroSlideItem[]>(INITIAL_SLIDES);
  editingId = signal<number | null>(null);
  uploadingImage = signal(false);
  uploadedImageUrl = signal('');

  heroForm = this.fb.nonNullable.group({
    eyebrow: ['Our Services', [Validators.required]],
    title: ['', [Validators.required]],
    text: ['', [Validators.required]],
    image: ['', [Validators.required]],
    ctaLabel: ['Know More', [Validators.required]],
    ctaHref: ['/our-services', [Validators.required]],
  });

  onImageSelected(event: Event, input: HTMLInputElement) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.uploadingImage.set(true);
    this.cloudinary.uploadImage(file, 'Cloudstech/home-hero').subscribe({
      next: res => {
        const url = res.secure_url || res.url;
        this.heroForm.controls.image.setValue(url);
        this.heroForm.controls.image.markAsTouched();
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
    this.heroForm.controls.image.setValue('');
    this.heroForm.controls.image.markAsTouched();
    this.uploadedImageUrl.set('');
    if (input) input.value = '';
  }

  openPreview(url: string, title?: string) {
    this.confirmDialog.openImagePreview(url, title || 'Hero Slide Image');
  }

  submitSlide() {
    if (this.uploadingImage()) {
      this.toast.info('Please wait for image upload to finish.');
      return;
    }

    if (this.heroForm.invalid) {
      this.heroForm.markAllAsTouched();
      this.toast.warning('Please fill in all required hero slide fields.');
      return;
    }

    const value = this.heroForm.getRawValue();
    const id = this.editingId();

    if (id !== null) {
      this.slides.update(list => list.map(s => (s.id === id ? { id, ...value } : s)));
      this.toast.success(`Hero slide "${value.title}" updated.`);
    } else {
      const nextId = Math.max(0, ...this.slides().map(s => s.id)) + 1;
      this.slides.update(list => [...list, { id: nextId, ...value }]);
      this.toast.success(`Hero slide "${value.title}" added.`);
    }
    this.resetForm();
  }

  editSlide(slide: HeroSlideItem) {
    this.editingId.set(slide.id);
    this.uploadedImageUrl.set(slide.image);
    this.heroForm.patchValue({
      eyebrow: slide.eyebrow,
      title: slide.title,
      text: slide.text,
      image: slide.image,
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
    });
  }

  deleteSlide(slide: HeroSlideItem) {
    this.confirmDialog
      .confirmDelete({
        title: 'Delete Hero Slide',
        message: 'Are you sure you want to delete this hero slide?',
        itemName: slide.title,
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.slides.update(list => list.filter(s => s.id !== slide.id));
        if (this.editingId() === slide.id) this.resetForm();
        this.toast.success(`Hero slide "${slide.title}" deleted.`);
      });
  }

  resetForm() {
    this.editingId.set(null);
    this.uploadedImageUrl.set('');
    this.heroForm.reset({
      eyebrow: 'Our Services',
      title: '',
      text: '',
      image: '',
      ctaLabel: 'Know More',
      ctaHref: '/our-services',
    });
  }
}
