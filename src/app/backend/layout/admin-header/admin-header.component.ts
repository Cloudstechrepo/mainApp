import { Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminThemeService } from '../../core/admin-theme.service';
import { AuthSessionService } from '../../core/auth-session.service';
import { LoginService } from '../../../frontend/components/pages/login/login.service';

@Component({
  selector: 'app-admin-header',
  imports: [MatIconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './admin-header.component.html',
  styleUrl: './admin-header.component.scss',
})
export class AdminHeaderComponent {
  readonly theme = inject(AdminThemeService);
  readonly session = inject(AuthSessionService);
  private readonly loginService = inject(LoginService);

  collapsed = input(false);
  toggleSidebar = output<void>();

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.theme.searchQuery.set(value);
  }

  logout() {
    this.loginService.logout();
  }
}
