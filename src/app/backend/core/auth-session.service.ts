import { isPlatformBrowser } from '@angular/common';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BACKEND_API_PATH } from './backend-api-path';

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  access_token?: string;
  jwtToken?: string;
  jwt?: string;
  expiresAtUtc?: string;
  refreshToken?: string;
  refresh_token?: string;
  refreshTokenExpiresAtUtc?: string;
  name?: string;
  email?: string;
  roles?: string[];
  permissions?: string[];
}

export interface AuthUserSession {
  token: string;
  expiresAtUtc?: string;
  refreshToken?: string;
  refreshTokenExpiresAtUtc?: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'auth_user';
const EXPIRY_BUFFER_MS = 15_000; // refresh 15s before actual expiry

@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly rawHttp = new HttpClient(inject(HttpBackend));
  private readonly initialized = signal(false);
  private refreshInFlight$: Observable<boolean> | null = null;

  readonly session = signal<AuthUserSession | null>(null);

  readonly token = computed(() => this.session()?.token ?? '');
  readonly refreshToken = computed(() => this.session()?.refreshToken ?? '');
  readonly userName = computed(() => this.session()?.name ?? 'Admin User');
  readonly userEmail = computed(() => this.session()?.email ?? 'admin@cloudstech.com');
  readonly roles = computed(() => this.session()?.roles ?? []);
  readonly permissions = computed(() => this.session()?.permissions ?? []);
  readonly userInitials = computed(() => {
    const parts = this.userName().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'A';
    return parts
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  });

  readonly isAuthenticated = computed(() => {
    const current = this.session();
    if (!current) return false;
    if (environment.useHttpCookies) {
      return !this.isAccessTokenExpired(current);
    }
    if (!current.token) return false;
    // Allow session to remain active if access_token is valid OR refresh_token can renew it
    return !this.isAccessTokenExpired(current) || this.canRefreshToken(current);
  });

  /**
   * Restores user info, access_token, and refresh_token from localStorage on reload,
   * or restores profile metadata when HttpOnly cookies are enabled on HTTPS.
   */
  InitializeSession(): AuthUserSession | null {
    if (!this.isBrowser) {
      this.initialized.set(true);
      return null;
    }

    if (environment.useHttpCookies) {
      const rawProfile = localStorage.getItem(USER_KEY);
      if (rawProfile) {
        try {
          const parsed = JSON.parse(rawProfile) as Partial<AuthUserSession>;
          if (parsed.email) {
            this.session.set({
              token: '',
              expiresAtUtc: parsed.expiresAtUtc,
              refreshTokenExpiresAtUtc: parsed.refreshTokenExpiresAtUtc,
              name: parsed.name ?? 'Admin User',
              email: parsed.email,
              roles: parsed.roles ?? [],
              permissions: parsed.permissions ?? [],
            });
          }
        } catch {
          localStorage.removeItem(USER_KEY);
        }
      }
      this.initialized.set(true);
      return this.session();
    }

    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY) ?? '';
    const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY) ?? '';
    const rawUser = localStorage.getItem(USER_KEY);

    if ((!accessToken && !storedRefreshToken) || !rawUser) {
      this.session.set(null);
      this.initialized.set(true);
      return null;
    }

    try {
      const user = JSON.parse(rawUser) as Partial<AuthUserSession>;
      const restored: AuthUserSession = {
        token: accessToken,
        expiresAtUtc: user.expiresAtUtc,
        refreshToken: storedRefreshToken || user.refreshToken,
        refreshTokenExpiresAtUtc: user.refreshTokenExpiresAtUtc,
        name: user.name ?? 'Admin User',
        email: user.email ?? '',
        roles: user.roles ?? [],
        permissions: user.permissions ?? [],
      };

      // Clear only if access token is expired AND there is no valid refresh token
      if (this.isAccessTokenExpired(restored) && !this.canRefreshToken(restored)) {
        this.clearSession();
        this.initialized.set(true);
        return null;
      }

      this.session.set(restored);
      this.initialized.set(true);
      return restored;
    } catch {
      this.clearSession();
      this.initialized.set(true);
      return null;
    }
  }

  ensureInitialized() {
    if (!this.initialized()) {
      this.InitializeSession();
    }
  }

  /**
   * Verifies the user session; if access_token is expired, automatically calls
   * the refresh endpoint using refresh_token from localStorage and updates storage.
   */
  verifySession(): Observable<boolean> {
    this.ensureInitialized();
    const current = this.session();

    if (!current) {
      return of(false);
    }

    if (!this.isAccessTokenExpired(current)) {
      return of(true);
    }

    if (this.canRefreshToken(current)) {
      return this.refreshAccessToken();
    }

    this.clearSession();
    return of(false);
  }

  isAccessTokenExpired(target: AuthUserSession | null = this.session()): boolean {
    if (!target) return true;
    if (!environment.useHttpCookies && !target.token) return true;

    const expiryMs = target.expiresAtUtc
      ? Date.parse(target.expiresAtUtc)
      : this.decodeJwtExpiryMs(target.token);

    if (!expiryMs || Number.isNaN(expiryMs)) {
      return false;
    }
    return expiryMs - EXPIRY_BUFFER_MS <= Date.now();
  }

  canRefreshToken(target: AuthUserSession | null = this.session()): boolean {
    if (!target) return false;
    const rt = target.refreshToken || (this.isBrowser ? localStorage.getItem(REFRESH_TOKEN_KEY) ?? '' : '');
    if (!environment.useHttpCookies && !rt) return false;
    if (target.refreshTokenExpiresAtUtc) {
      const rtExpiry = Date.parse(target.refreshTokenExpiresAtUtc);
      if (!Number.isNaN(rtExpiry) && rtExpiry <= Date.now()) {
        return false;
      }
    }
    return true;
  }

  /**
   * Picks refresh_token from localStorage, calls /api/Auth/Refresh,
   * and stores the new access_token + refresh_token in the same localStorage items.
   */
  refreshAccessToken(): Observable<boolean> {
    if (this.refreshInFlight$) {
      return this.refreshInFlight$;
    }

    const current = this.session();
    const storedRefreshToken =
      current?.refreshToken || (this.isBrowser ? localStorage.getItem(REFRESH_TOKEN_KEY) ?? '' : '');
    const storedAccessToken =
      current?.token || (this.isBrowser ? localStorage.getItem(ACCESS_TOKEN_KEY) ?? '' : '');

    if (!environment.useHttpCookies && !storedRefreshToken) {
      this.clearSession();
      return of(false);
    }

    const payload = environment.useHttpCookies
      ? {}
      : {
          refreshToken: storedRefreshToken,
          token: storedAccessToken,
        };

    this.refreshInFlight$ = this.rawHttp
      .post<LoginResponse>(BACKEND_API_PATH.auth.refresh, payload, {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(
        tap(response => {
          this.setSession(response);
        }),
        map(() => true),
        catchError(() => {
          this.clearSession();
          return of(false);
        }),
        finalize(() => {
          this.refreshInFlight$ = null;
        }),
        shareReplay(1)
      );

    return this.refreshInFlight$;
  }

  setSession(response: LoginResponse) {
    const previous = this.session();
    const resolvedToken =
      response.token ??
      response.accessToken ??
      response.access_token ??
      response.jwtToken ??
      response.jwt ??
      '';
    const resolvedRefreshToken =
      response.refreshToken ?? response.refresh_token ?? previous?.refreshToken ?? '';

    const nextSession: AuthUserSession = {
      token: environment.useHttpCookies ? '' : resolvedToken,
      expiresAtUtc: response.expiresAtUtc ?? previous?.expiresAtUtc,
      refreshToken: environment.useHttpCookies ? undefined : resolvedRefreshToken,
      refreshTokenExpiresAtUtc:
        response.refreshTokenExpiresAtUtc ?? previous?.refreshTokenExpiresAtUtc,
      name: response.name ?? previous?.name ?? 'Admin User',
      email: response.email ?? previous?.email ?? '',
      roles: response.roles ?? previous?.roles ?? [],
      permissions: response.permissions ?? previous?.permissions ?? [],
    };

    this.session.set(nextSession);
    this.initialized.set(true);

    if (this.isBrowser) {
      if (environment.useHttpCookies) {
        localStorage.setItem(
          USER_KEY,
          JSON.stringify({
            name: nextSession.name,
            email: nextSession.email,
            roles: nextSession.roles,
            permissions: nextSession.permissions,
            expiresAtUtc: nextSession.expiresAtUtc,
            refreshTokenExpiresAtUtc: nextSession.refreshTokenExpiresAtUtc,
          })
        );
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      } else {
        localStorage.setItem(ACCESS_TOKEN_KEY, resolvedToken);
        if (resolvedRefreshToken) {
          localStorage.setItem(REFRESH_TOKEN_KEY, resolvedRefreshToken);
        }
        localStorage.setItem(
          USER_KEY,
          JSON.stringify({
            expiresAtUtc: nextSession.expiresAtUtc,
            refreshTokenExpiresAtUtc: nextSession.refreshTokenExpiresAtUtc,
            name: nextSession.name,
            email: nextSession.email,
            roles: nextSession.roles,
            permissions: nextSession.permissions,
          })
        );
      }
    }
  }

  clearSession() {
    this.session.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  hasRole(requiredRoles?: string[]): boolean {
    if (!requiredRoles?.length) return true;
    const userRoles = this.roles().map(r => r.toLowerCase());
    return requiredRoles.some(r => userRoles.includes(r.toLowerCase()));
  }

  hasPermission(requiredPermissions?: string[]): boolean {
    if (!requiredPermissions?.length) return true;
    const userPerms = this.permissions();
    return requiredPermissions.every(p => userPerms.includes(p));
  }

  private decodeJwtExpiryMs(token: string): number | null {
    if (!token || !this.isBrowser) return null;
    try {
      const payloadSegment = token.split('.')[1];
      if (!payloadSegment) return null;
      const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
      const json = JSON.parse(atob(base64)) as { exp?: number };
      return typeof json.exp === 'number' ? json.exp * 1000 : null;
    } catch {
      return null;
    }
  }
}
