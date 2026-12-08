import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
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
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';
import { ConfirmDialogService } from '../../shared/confirm-dialog.service';
import { UserActionsCellComponent } from './user-actions-cell.component';

ModuleRegistry.registerModules([AllCommunityModule]);

export type UserRole = 'Admin' | 'Editor' | 'User';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  active: boolean;
  lastActive: string;
}

const USERS_STORAGE_KEY = 'cloudstech_admin_users';

const INITIAL_USERS: AdminUser[] = [
  { id: 1, name: 'Admin User', email: 'admin@cloudstech.com', role: 'Admin', active: true, lastActive: '2 mins ago' },
  { id: 2, name: 'Aarav Sharma', email: 'aarav.sharma@cloudstech.com', role: 'Editor', active: true, lastActive: '18 mins ago' },
  { id: 3, name: 'Priya Nair', email: 'priya.nair@cloudstech.com', role: 'Editor', active: true, lastActive: '1 hour ago' },
  { id: 4, name: 'Rohan Verma', email: 'rohan.verma@cloudstech.com', role: 'User', active: true, lastActive: 'Yesterday' },
  { id: 5, name: 'Neha Kulkarni', email: 'neha.k@cloudstech.com', role: 'User', active: false, lastActive: '5 days ago' },
  { id: 6, name: 'Vikram Patel', email: 'vikram.p@cloudstech.com', role: 'User', active: true, lastActive: '3 hours ago' },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');
}

function loadLocalUsers(): AdminUser[] {
  if (typeof localStorage === 'undefined') {
    return INITIAL_USERS.map(u => ({ ...u }));
  }
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return INITIAL_USERS.map(u => ({ ...u }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_USERS.map(u => ({ ...u }));
    return parsed;
  } catch {
    return INITIAL_USERS.map(u => ({ ...u }));
  }
}

function saveLocalUsers(list: AdminUser[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

@Component({
  selector: 'app-users',
  imports: [FormsModule, MatIconModule, AgGridAngular, PageHeaderComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent {
  readonly theme = inject(AdminThemeService);
  private readonly toast = inject(AdminToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  private gridApi: GridApi<AdminUser> | null = null;

  breadcrumbs = ['Dashboard', 'User Management', 'Users'];
  roleFilters: ('All' | UserRole)[] = ['All', 'Admin', 'Editor', 'User'];
  selectedRole = signal<'All' | UserRole>('All');
  users = signal<AdminUser[]>(loadLocalUsers());
  localSearch = signal('');

  showForm = signal(false);
  editingId = signal<number | null>(null);
  formName = signal('');
  formEmail = signal('');
  formPassword = signal('');
  formRole = signal<UserRole>('User');

  readonly gridTheme = computed(() => {
    const scheme = this.theme.mode() === 'dark' ? colorSchemeDarkBlue : colorSchemeLight;
    return themeQuartz.withPart(scheme).withParams({
      headerFontSize: 14,
      headerFontWeight: 400,
      cellFontSize: 12,
      rowBorder: false,
      columnBorder: false,
      pinnedColumnBorder: false,
      wrapperBorder: false,
    });
  });

  filteredUsers = computed(() => {
    const localQ = this.localSearch().trim().toLowerCase();
    const globalQ = this.theme.searchQuery().trim().toLowerCase();
    const q = localQ || globalQ;
    const role = this.selectedRole();

    return this.users().filter(u => {
      const matchesRole = role === 'All' || u.role === role;
      if (!q) return matchesRole;
      const statusLabel = u.active ? 'active' : 'inactive';
      const matchesQuery =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.lastActive.toLowerCase().includes(q) ||
        statusLabel.includes(q);
      return matchesRole && matchesQuery;
    });
  });

  defaultColDef: ColDef<AdminUser> = {
    sortable: true,
    filter: false,
    resizable: true,
    flex: 1,
    minWidth: 130,
  };

  colDefs: ColDef<AdminUser>[] = [
    {
      field: 'name',
      headerName: 'User',
      flex: 1.8,
      minWidth: 240,
      cellRenderer: (params: { data?: AdminUser }) => {
        const user = params.data;
        if (!user) return '';
        const initials = escapeHtml(getInitials(user.name));
        const name = escapeHtml(user.name);
        const email = escapeHtml(user.email);
        return `
          <div style="display:flex;align-items:center;gap:10px;height:100%;line-height:1.25;">
            <span style="width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(20,123,230,0.12);color:#147be6;font-size:12px;font-weight:700;flex-shrink:0;">
              ${initials}
            </span>
            <div style="min-width:0;overflow:hidden;">
              <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${name}</div>
              <div style="font-size:12px;opacity:0.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${email}</div>
            </div>
          </div>
        `;
      },
    },
    {
      field: 'role',
      headerName: 'Role',
      minWidth: 120,
      maxWidth: 160,
      cellRenderer: (params: { value?: UserRole }) => {
        const role = params.value ?? 'User';
        let bg = 'rgba(100,116,139,0.12)';
        let border = '1px solid rgba(100,116,139,0.25)';
        let color = '#64748b';
        if (role === 'Admin') {
          bg = 'rgba(20,123,230,0.14)';
          border = '1px solid rgba(20,123,230,0.25)';
          color = '#147be6';
        } else if (role === 'Editor') {
          bg = 'rgba(15,138,79,0.12)';
          border = '1px solid rgba(15,138,79,0.25)';
          color = '#0f8a4f';
        }
        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span style="padding:3px 11px;border-radius:999px;font-size:12px;font-weight:600;background:${bg};border:${border};color:${color};line-height:1.4;">
              ${escapeHtml(role)}
            </span>
          </div>
        `;
      },
    },
    {
      field: 'active',
      headerName: 'Status',
      minWidth: 130,
      maxWidth: 170,
      cellRenderer: (params: { value?: boolean }) => {
        const active = Boolean(params.value);
        const bg = active ? 'rgba(15,138,79,0.08)' : 'rgba(100,116,139,0.08)';
        const border = active ? 'rgba(15,138,79,0.3)' : 'rgba(100,116,139,0.28)';
        const color = active ? '#0f8a4f' : '#64748b';
        const dotColor = active ? '#0f8a4f' : '#64748b';
        const label = active ? 'Active' : 'Inactive';
        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span title="Click to toggle status" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;padding:3px 11px;border-radius:999px;font-size:12px;font-weight:500;background:${bg};border:1px solid ${border};color:${color};line-height:1.4;">
              <span style="width:7px;height:7px;border-radius:50%;background:${dotColor};"></span>
              <span>${label}</span>
            </span>
          </div>
        `;
      },
    },
    {
      field: 'lastActive',
      headerName: 'Last Active',
      minWidth: 140,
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
      pinned: 'right',
      cellRenderer: UserActionsCellComponent,
      cellRendererParams: {
        onEdit: (row: AdminUser) => this.startEdit(row),
        onDelete: (row: AdminUser) => this.removeUser(row),
      },
    },
  ];

  onGridReady(event: GridReadyEvent<AdminUser>) {
    this.gridApi = event.api;
  }

  onCellClicked(event: CellClickedEvent<AdminUser>) {
    if (event.colDef.field === 'active' && event.data) {
      this.toggleStatus(event.data.id);
    }
  }

  toggleFormButton() {
    if (this.showForm()) {
      this.cancelForm();
    } else {
      this.startAdd();
    }
  }

  startAdd() {
    this.editingId.set(null);
    this.formName.set('');
    this.formEmail.set('');
    this.formPassword.set('');
    this.formRole.set('User');
    this.showForm.set(true);
  }

  startEdit(row: AdminUser) {
    this.editingId.set(row.id);
    this.formName.set(row.name);
    this.formEmail.set(row.email);
    this.formPassword.set(row.passwordHash ?? '');
    this.formRole.set(row.role);
    this.showForm.set(true);
  }

  cancelForm() {
    this.editingId.set(null);
    this.formName.set('');
    this.formEmail.set('');
    this.formPassword.set('');
    this.formRole.set('User');
    this.showForm.set(false);
  }

  saveUser() {
    const name = this.formName().trim();
    const email = this.formEmail().trim();
    const password = this.formPassword().trim();
    const editId = this.editingId();

    if (!name || !email || !password) {
      this.toast.warning('Please enter name, email, and password.');
      return;
    }

    if (editId !== null) {
      this.updateUsers(list =>
        list.map(u =>
          u.id === editId
            ? {
                ...u,
                name,
                email,
                passwordHash: password,
                role: this.formRole(),
              }
            : u
        )
      );
      this.toast.success(`User "${name}" updated.`);
    } else {
      const nextId = Math.max(0, ...this.users().map(u => u.id)) + 1;
      this.updateUsers(list => [
        {
          id: nextId,
          name,
          email,
          passwordHash: password,
          role: this.formRole(),
          active: true,
          lastActive: 'Just now',
        },
        ...list,
      ]);
      this.toast.success(`User "${name}" added.`);
    }

    this.cancelForm();
  }

  toggleStatus(id: number) {
    this.updateUsers(list =>
      list.map(u => (u.id === id ? { ...u, active: !u.active } : u))
    );
    this.toast.info('User status updated.');
  }

  removeUser(row: AdminUser) {
    this.confirmDialog
      .confirmDelete({
        title: 'Remove User',
        message: 'Are you sure you want to remove this user?',
        itemName: row.name,
        confirmText: 'Remove',
      })
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.updateUsers(list => list.filter(u => u.id !== row.id));
        if (this.editingId() === row.id) {
          this.cancelForm();
        }
        this.toast.success(`User "${row.name}" removed.`);
      });
  }

  resetSearch() {
    this.selectedRole.set('All');
    this.localSearch.set('');
    this.theme.searchQuery.set('');
    this.gridApi?.applyColumnState({ defaultState: { sort: null } });
  }

  private updateUsers(updater: (list: AdminUser[]) => AdminUser[]) {
    const next = updater(this.users());
    this.users.set(next);
    saveLocalUsers(next);
  }
}
