import { Component, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NAV_GROUPS } from '../../core/nav.config';
import { AuthSessionService } from '../../core/auth-session.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly session = inject(AuthSessionService);
  collapsed = input(false);
  groups = NAV_GROUPS;
}
