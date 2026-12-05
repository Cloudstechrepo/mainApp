import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AdminToastService } from '../../../core/admin-toast.service';
import { ConfirmDialogService } from '../../../shared/confirm-dialog.service';

export interface WhyChooseItem {
  id: number;
  title: string;
  icon: string;
  description: string;
}

const INITIAL_REASONS: WhyChooseItem[] = [
  {
    id: 1,
    title: 'Reliable Technology',
    icon: 'verified_user',
    description: 'Business-focused solutions designed with reliability, security, and maintainability in mind.',
  },
  {
    id: 2,
    title: 'Scalable Solutions',
    icon: 'trending_up',
    description: 'Flexible software architectures that evolve alongside your changing business requirements.',
  },
  {
    id: 3,
    title: 'Customer-Focused',
    icon: 'support_agent',
    description: 'Solutions aligned with your objectives, workflows, and the needs of your end users.',
  },
  {
    id: 4,
    title: 'Continuous Improvement',
    icon: 'auto_awesome',
    description: 'A commitment to optimizing operations through thoughtful engineering and ongoing support.',
  },
];

@Component({
  selector: 'app-home-why-choose-us',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './why-choose-us.component.html',
  styleUrl: './why-choose-us.component.scss',
})
export class WhyChooseUsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  reasons = signal<WhyChooseItem[]>(INITIAL_REASONS);
  editingId = signal<number | null>(null);

  reasonForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    icon: ['verified_user', [Validators.required]],
    description: ['', [Validators.required]],
  });

  submitReason() {
    if (this.reasonForm.invalid) {
      this.reasonForm.markAllAsTouched();
      this.toast.warning('Please fill in all required fields.');
      return;
    }

    const value = this.reasonForm.getRawValue();
    const id = this.editingId();

    if (id !== null) {
      this.reasons.update(list => list.map(r => (r.id === id ? { id, ...value } : r)));
      this.toast.success(`"${value.title}" updated.`);
    } else {
      const nextId = Math.max(0, ...this.reasons().map(r => r.id)) + 1;
      this.reasons.update(list => [...list, { id: nextId, ...value }]);
      this.toast.success(`"${value.title}" added.`);
    }
    this.resetForm();
  }

  editReason(item: WhyChooseItem) {
    this.editingId.set(item.id);
    this.reasonForm.patchValue({
      title: item.title,
      icon: item.icon,
      description: item.description,
    });
  }

  deleteReason(item: WhyChooseItem) {
    this.confirmDialog
      .confirmDelete({
        title: 'Delete Item',
        message: 'Are you sure you want to remove this Why Choose Us card?',
        itemName: item.title,
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.reasons.update(list => list.filter(r => r.id !== item.id));
        if (this.editingId() === item.id) this.resetForm();
        this.toast.success(`"${item.title}" deleted.`);
      });
  }

  resetForm() {
    this.editingId.set(null);
    this.reasonForm.reset({
      title: '',
      icon: 'verified_user',
      description: '',
    });
  }
}
