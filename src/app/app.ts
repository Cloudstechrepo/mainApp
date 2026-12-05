import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminLoaderComponent } from './backend/layout/admin-loader/admin-loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AdminLoaderComponent],
  template: `
    <app-admin-loader />
    <router-outlet></router-outlet>
  `,
})
export class App {}
