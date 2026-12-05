import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';
import { ConfirmDialogService } from '../../shared/confirm-dialog.service';

export type UserRole = 'Admin' | 'Editor' | 'User';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  lastActive: string;
}

const INITIAL_USERS: AdminUser[] = [
  { id: 1, name: 'Admin User', email: 'admin@cloudstech.com', role: 'Admin', active: true, lastActive: '2 mins ago' },
  { id: 2, name: 'Aarav Sharma', email: 'aarav.sharma@cloudstech.com', role: 'Editor', active: true, lastActive: '18 mins ago' },
  { id: 3, name: 'Priya Nair', email: 'priya.nair@cloudstech.com', role: 'Editor', active: true, lastActive: '1 hour ago' },
  { id: 4, name: 'Rohan Verma', email: 'rohan.verma@cloudstech.com', role: 'User', active: true, lastActive: 'Yesterday' },
  { id: 5, name: 'Neha Kulkarni', email: 'neha.k@cloudstech.com', role: 'User', active: false, lastActive: '5 days ago' },
  { id: 6, name: 'Vikram Patel', email: 'vikram.p@cloudstech.com', role: 'User', active: true, lastActive: '3 hours ago' },
];

@Component({
  selector: 'app-users',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent {
  private theme = inject(AdminThemeService);
  private toast = inject(AdminToastService);
  private confirmDialog = inject(ConfirmDialogService);

  breadcrumbs = ['Dashboard', 'User Management', 'Users'];
  roleFilters: ('All' | UserRole)[] = ['All', 'Admin', 'Editor', 'User'];
  selectedRole = signal<'All' | UserRole>('All');
  users = signal<AdminUser[]>(INITIAL_USERS);

  showAddForm = signal(false);
  newName = signal('');
  newEmail = signal('');
  newRole = signal<UserRole>('User');

  filteredUsers = computed(() => {
    const q = this.theme.searchQuery().trim().toLowerCase();
    const role = this.selectedRole();
    return this.users().filter(u => {
      const matchesRole = role === 'All' || u.role === role;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  });

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  }

  toggleStatus(id: number) {
    this.users.update(list =>
      list.map(u => (u.id === id ? { ...u, active: !u.active } : u))
    );
    this.toast.info('User status updated.');
  }

  removeUser(id: number) {
    const target = this.users().find(u => u.id === id);
    this.confirmDialog
      .confirmDelete({
        title: 'Remove User',
        message: 'Are you sure you want to remove this user?',
        itemName: target?.name,
        confirmText: 'Remove',
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.users.update(list => list.filter(u => u.id !== id));
        this.toast.success('User removed.');
      });
  }

  addUser() {
    const name = this.newName().trim();
    const email = this.newEmail().trim();
    if (!name || !email) return;

    const nextId = Math.max(0, ...this.users().map(u => u.id)) + 1;
    this.users.update(list => [
      { id: nextId, name, email, role: this.newRole(), active: true, lastActive: 'Just now' },
      ...list,
    ]);
    this.newName.set('');
    this.newEmail.set('');
    this.newRole.set('User');
    this.showAddForm.set(false);
    this.toast.success(`User "${name}" added.`);
  }
}
