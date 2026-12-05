import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AdminThemeService } from '../../core/admin-theme.service';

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
  selector: 'app-overview',
  imports: [FormsModule, MatIconModule, PageHeaderComponent],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class OverviewComponent {
  private theme = inject(AdminThemeService);

  breadcrumbs = ['Dashboard', 'Role & Permissions', 'Manage Permissions'];
  actions: { key: ActionKey; label: string }[] = [
    { key: 'view', label: 'View' },
    { key: 'create', label: 'Create' },
    { key: 'update', label: 'Update' },
    { key: 'delete', label: 'Delete' },
  ];

  groups = signal<PermissionGroup[]>(DEFAULT_GROUPS.map(g => ({ ...g })));
  publishingOpen = signal(true);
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
    this.savedMessage.set(`Saved permissions for "${this.roleName() || 'Role'}"`);
    setTimeout(() => this.savedMessage.set(''), 3000);
  }
}
