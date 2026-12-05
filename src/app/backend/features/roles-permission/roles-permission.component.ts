import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';

export interface PermissionGroup {
  key: string;
  label: string;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

const DEFAULT_GROUPS: PermissionGroup[] = [
  { key: 'users', label: 'Users', view: true, create: true, update: true, delete: true },
  { key: 'posts', label: 'Posts', view: true, create: true, update: true, delete: true },
  { key: 'categories', label: 'Categories', view: true, create: true, update: true, delete: true },
  { key: 'tags', label: 'Tags', view: true, create: true, update: true, delete: true },
  { key: 'pages', label: 'Pages', view: true, create: true, update: true, delete: true },
  { key: 'comments', label: 'Comments', view: true, create: true, update: true, delete: true },
  { key: 'profiles', label: 'Profiles', view: true, create: true, update: true, delete: true },
  { key: 'permissions', label: 'Permissions', view: true, create: true, update: true, delete: true },
];

type ActionKey = 'view' | 'create' | 'update' | 'delete';

@Component({
  selector: 'app-roles-permission',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './roles-permission.component.html',
  styleUrl: './roles-permission.component.scss',
})
export class RolesPermissionComponent {
  private theme = inject(AdminThemeService);
  private toast = inject(AdminToastService);

  breadcrumbs = ['Dashboard', 'Role & Permissions', 'Manage Permissions'];
  actions: { key: ActionKey; label: string }[] = [
    { key: 'view', label: 'View' },
    { key: 'create', label: 'Create' },
    { key: 'update', label: 'Update' },
    { key: 'delete', label: 'Delete' },
  ];

  groups = signal<PermissionGroup[]>(DEFAULT_GROUPS.map(g => ({ ...g })));
  rolePanelOpen = signal(true);
  roleName = signal('User');
  guardName = signal('web');
  description = signal('');
  savedMessage = signal('');

  filteredGroups = computed(() => {
    const q = this.theme.searchQuery().trim().toLowerCase();
    return q ? this.groups().filter(g => g.label.toLowerCase().includes(q)) : this.groups();
  });

  allEnabled = computed(() =>
    this.groups().every(g => g.view && g.create && g.update && g.delete)
  );

  isGroupEnabled(group: PermissionGroup): boolean {
    return group.view || group.create || group.update || group.delete;
  }

  toggleGroup(key: string) {
    this.groups.update(list =>
      list.map(g => {
        if (g.key !== key) return g;
        const next = !this.isGroupEnabled(g);
        return { ...g, view: next, create: next, update: next, delete: next };
      })
    );
  }

  toggleAction(key: string, action: ActionKey) {
    this.groups.update(list =>
      list.map(g => (g.key === key ? { ...g, [action]: !g[action] } : g))
    );
  }

  toggleAllPermissions() {
    const next = !this.allEnabled();
    this.groups.update(list =>
      list.map(g => ({ ...g, view: next, create: next, update: next, delete: next }))
    );
  }

  saveChanges() {
    const msg = `Saved permissions for "${this.roleName() || 'Role'}"`;
    this.savedMessage.set(msg);
    this.toast.success(msg);
    setTimeout(() => this.savedMessage.set(''), 3000);
  }
}
