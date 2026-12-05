import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AdminToastService } from '../../../../backend/core/admin-toast.service';
import { AuthSessionService, LoginResponse } from '../../../../backend/core/auth-session.service';
import { BACKEND_API_PATH } from '../../../../backend/core/backend-api-path';

export interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(AuthSessionService);
  private readonly toast = inject(AdminToastService);
  private readonly router = inject(Router);

  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(BACKEND_API_PATH.auth.login, payload, {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(
        tap(response => {
          this.session.setSession(response);
          this.toast.success(`Welcome back, ${response.name || response.email}!`);
        })
      );
  }

  InitializeSession() {
    return this.session.InitializeSession();
  }

  logout() {
    this.session.clearSession();
    this.toast.info('Signed out successfully.');
    this.router.navigate(['/admin']);
  }
}
