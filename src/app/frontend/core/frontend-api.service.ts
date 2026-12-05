import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * Dedicated API service for public frontend endpoints,
 * separated from BackendApiService.
 */
@Injectable({ providedIn: 'root' })
export class FrontendApiService {
  private readonly http = inject(HttpClient);

  get<T>(url: string, params?: HttpParams | Record<string, string | number | boolean>): Observable<T> {
    return this.http.get<T>(url, { params });
  }

  post<T>(url: string, body: unknown): Observable<T> {
    return this.http.post<T>(url, body);
  }
}
