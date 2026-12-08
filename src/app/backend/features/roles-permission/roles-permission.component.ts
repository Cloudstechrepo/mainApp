import { Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AdminToastService } from '../../core/admin-toast.service';
import { NAV_GROUPS } from '../../core/nav.config';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

export interface PermissionGroup {
  key: string;
  label: string;
  icon: string;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  icon: string;
  description: string;
  modules: PermissionGroup[];
}

type ActionKey = 'view' | 'create' | 'update' | 'delete';

function buildSidebarModules(preset: 'all' | 'editor'): PermissionGroup[] {
  const items = NAV_GROUPS.flatMap(g => g.items ?? []);
  const editorKeys = new Set([
    'dashboard',
    'home',
    'about-us',
    'vision',
    'mission',
    'our-services',
    'careers',
    'contact-us',
  ]);

  return items.map(item => {
    const key = (item.route?.split('/').pop() || item.label)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');

    if (preset === 'all') {
      return { key, label: item.label, icon: item.icon, view: true, create: true, update: true, delete: true };
    }
    const allowed = editorKeys.has(key);
    return {
      key,
      label: item.label,
      icon: item.icon,
      view: allowed,
      create: allowed && key !== 'dashboard',
      update: allowed && key !== 'dashboard',
      delete: false,
    };
  });
}

const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    name: 'Admin',
    icon: 'admin_panel_settings',
    description: 'Full access to all modules and system settings',
    modules: buildSidebarModules('all'),
  },
  {
    id: 'editor',
    name: 'Editor',
    icon: 'edit_note',
    description: 'Manage website pages, services, and career listings',
    modules: buildSidebarModules('editor'),
  },
];

@Component({
  selector: 'app-roles-permission',
  imports: [MatIconModule, PageHeaderComponent],
  templateUrl: './roles-permission.component.html',
  styleUrl: './roles-permission.component.scss',
})
export class RolesPermissionComponent {
  private readonly theme = inject(AdminThemeService);
  private readonly toast = inject(AdminToastService);

  breadcrumbs = ['Dashboard', 'Manage Account', 'Administrators'];
  actions: { key: ActionKey; label: string }[] = [
    { key: 'view', label: 'View' },
    { key: 'create', label: 'Create' },
    { key: 'update', label: 'Update' },
    { key: 'delete', label: 'Delete' },
  ];

  roles = signal<RoleDefinition[]>(INITIAL_ROLES);
  // First role is selected by default along with its permissions
  selectedRoleId = signal<string>(INITIAL_ROLES[0].id);

  selectedRole = computed(
    () => this.roles().find(r => r.id === this.selectedRoleId()) ?? this.roles()[0]
  );

  filteredModules = computed(() => {
    const q = this.theme.searchQuery().trim().toLowerCase();
    const list = this.selectedRole().modules;
    return q ? list.filter(m => m.label.toLowerCase().includes(q)) : list;
  });

  allEnabled = computed(() =>
    this.selectedRole().modules.every(g => g.view && g.create && g.update && g.delete)
  );

  selectRole(roleId: string) {
    this.selectedRoleId.set(roleId);
  }

  enabledModuleCount(role: RoleDefinition): number {
    return role.modules.filter(m => this.isGroupEnabled(m)).length;
  }

  isGroupEnabled(group: PermissionGroup): boolean {
    return group.view || group.create || group.update || group.delete;
  }

  toggleGroup(key: string) {
    const activeRoleId = this.selectedRole().id;
    this.roles.update(roleList =>
      roleList.map(role => {
        if (role.id !== activeRoleId) return role;
        return {
          ...role,
          modules: role.modules.map(g => {
            if (g.key !== key) return g;
            const next = !this.isGroupEnabled(g);
            return { ...g, view: next, create: next, update: next, delete: next };
          }),
        };
      })
    );
  }

  toggleAction(key: string, action: ActionKey) {
    const activeRoleId = this.selectedRole().id;
    this.roles.update(roleList =>
      roleList.map(role => {
        if (role.id !== activeRoleId) return role;
        return {
          ...role,
          modules: role.modules.map(g => (g.key === key ? { ...g, [action]: !g[action] } : g)),
        };
      })
    );
  }

  toggleAllPermissions() {
    const activeRoleId = this.selectedRole().id;
    const next = !this.allEnabled();
    this.roles.update(roleList =>
      roleList.map(role => {
        if (role.id !== activeRoleId) return role;
        return {
          ...role,
          modules: role.modules.map(g => ({
            ...g,
            view: next,
            create: next,
            update: next,
            delete: next,
          })),
        };
      })
    );
  }

  saveChanges() {
    const role = this.selectedRole();
    this.toast.success(`Saved permissions for "${role.name}" role.`);
  }
}
