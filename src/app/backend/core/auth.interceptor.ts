import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminLoaderService } from './admin-loader.service';
import { AdminToastService } from './admin-toast.service';
import { AuthSessionService } from './auth-session.service';
import { BACKEND_API_PATH } from './backend-api-path';

export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(AuthSessionService);
  const loader = inject(AdminLoaderService);
  const toast = inject(AdminToastService);
  const router = inject(Router);

  session.ensureInitialized();

  const isBackendCall = req.url.startsWith(environment.backendApiUrl);
  const isAuthPublicCall =
    req.url.startsWith(BACKEND_API_PATH.auth.login) ||
    req.url.startsWith(BACKEND_API_PATH.auth.refresh);
  const skipToast = req.context.get(SKIP_ERROR_TOAST);

  const attachToken = (request: HttpRequest<unknown>, token: string): HttpRequest<unknown> => {
    if (!isBackendCall) return request;
    const headers: Record<string, string> = {};
    if (token && !environment.useHttpCookies && !isAuthPublicCall) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return request.clone({
      withCredentials: environment.useHttpCookies,
      setHeaders: headers,
    });
  };

  loader.show();

  const shouldPreRefresh =
    isBackendCall &&
    !isAuthPublicCall &&
    session.isAccessTokenExpired() &&
    session.canRefreshToken();

  const request$ = shouldPreRefresh
    ? session.refreshAccessToken().pipe(
        switchMap(refreshed => {
          if (!refreshed) {
            if (!skipToast) toast.warning('Session expired. Please sign in again.');
            router.navigate(['/admin']);
            return throwError(() => new Error('Session expired'));
          }
          return next(attachToken(req, session.token()));
        })
      )
    : next(attachToken(req, session.token()));

  return request$.pipe(
    catchError((err: HttpErrorResponse) => {
      // If 401 on an authenticated backend request, try refreshing token once and retry
      if (err.status === 401 && isBackendCall && !isAuthPublicCall && session.canRefreshToken()) {
        return session.refreshAccessToken().pipe(
          switchMap(refreshed => {
            if (refreshed) {
              return next(attachToken(req, session.token()));
            }
            if (!skipToast) toast.warning('Session expired. Please sign in again.');
            router.navigate(['/admin']);
            return throwError(() => err);
          })
        );
      }

      if (!skipToast) {
        if (err.status === 401 && !isAuthPublicCall) {
          session.clearSession();
          toast.warning('Session expired. Please sign in again.', 4000, 'Session Expired');
          router.navigate(['/admin']);
        } else if (err.status === 403) {
          toast.error('You do not have permission to perform this action.', 4500, 'Access Denied');
        } else if (err instanceof HttpErrorResponse) {
          const { title, message } = formatHttpError(err);
          toast.error(message, 5000, title);
        }
      }

      return throwError(() => err);
    }),
    finalize(() => loader.hide())
  );
};

function formatHttpError(err: HttpErrorResponse): { title: string; message: string } {
  if (err.status === 0) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        title: 'No Internet Connection',
        message: 'You appear to be offline. Please check your network connection and try again.',
      };
    }
    return {
      title: 'Server Unavailable',
      message: 'Backend service is currently not responding. Please ensure the server is running and try again.',
    };
  }

  const bodyMessage = extractBackendMessage(err);

  if (err.status === 401) {
    return {
      title: 'Authentication Failed',
      message: bodyMessage || 'Invalid email or password. Please try again.',
    };
  }

  if (err.status === 400 || err.status === 422) {
    return {
      title: 'Validation Error',
      message: bodyMessage || 'Please check the submitted details and try again.',
    };
  }

  if (err.status === 404) {
    return {
      title: 'Not Found',
      message: bodyMessage || 'The requested resource or endpoint could not be found.',
    };
  }

  if (err.status === 502 || err.status === 503 || err.status === 504) {
    return {
      title: 'Service Unavailable',
      message: bodyMessage || 'The backend server is temporarily unavailable. Please try again shortly.',
    };
  }

  if (err.status >= 500) {
    return {
      title: 'Server Error',
      message: bodyMessage || 'An unexpected server error occurred. Please try again later.',
    };
  }

  return {
    title: 'Request Failed',
    message: bodyMessage || 'Something went wrong while processing your request.',
  };
}

function extractBackendMessage(err: HttpErrorResponse): string {
  const body = err.error;
  if (typeof body === 'string' && body.trim() && !body.trim().startsWith('<')) {
    return body.trim();
  }
  if (body && typeof body === 'object') {
    if (typeof body.error?.message === 'string' && body.error.message.trim()) {
      return body.error.message.trim();
    }
    if (typeof body.message === 'string' && body.message.trim()) return body.message.trim();
    if (typeof body.detail === 'string' && body.detail.trim()) return body.detail.trim();
    if (body.errors && typeof body.errors === 'object') {
      const firstError = Object.values(body.errors).flat().find(v => typeof v === 'string' && v.trim());
      if (typeof firstError === 'string') return firstError.trim();
    }
    if (typeof body.title === 'string' && body.title.trim()) return body.title.trim();
  }
  return '';
}
