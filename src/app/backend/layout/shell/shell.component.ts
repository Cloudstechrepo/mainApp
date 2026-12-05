import { Component, OnDestroy, ViewEncapsulation, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { AdminHeaderComponent } from '../admin-header/admin-header.component';
import { AdminFooterComponent } from '../admin-footer/admin-footer.component';
import { AdminThemeService } from '../../core/admin-theme.service';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, SidebarComponent, AdminHeaderComponent, AdminFooterComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  encapsulation: ViewEncapsulation.None, // lets the theme (html[data-admin-theme]) apply globally
})
export class ShellComponent implements OnDestroy {
  private theme = inject(AdminThemeService);
  collapsed = signal(false);

  constructor() {
    this.theme.apply();
  }

  ngOnDestroy() {
    this.theme.detach();
  }
}
