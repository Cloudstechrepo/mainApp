import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BACKEND_API_PATH } from './backend-api-path';

export interface BackendRequestOptions {
  params?: HttpParams | Record<string, string | number | boolean | readonly (string | number | boolean)[]>;
  headers?: HttpHeaders | Record<string, string | string[]>;
  context?: HttpContext;
}

export interface ServicePayload {
  name: string;
  description: string;
  slug: string;
  serviceImage: string;
  ipAddress?: string;
}

export type CreateServiceRequest = ServicePayload;
export type UpdateServiceRequest = ServicePayload;

export interface ServiceItem extends ServicePayload {
  id: string | number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Common API service for all authenticated backend endpoints.
 * Frontend public endpoints use FrontendApiService separately.
 */
@Injectable({ providedIn: 'root' })
export class BackendApiService {
  private readonly http = inject(HttpClient);
  readonly paths = BACKEND_API_PATH;

  get<T>(url: string, options: BackendRequestOptions = {}): Observable<T> {
    return this.http.get<T>(url, {
      ...options,
      withCredentials: environment.useHttpCookies,
    });
  }

  post<T>(url: string, body: unknown, options: BackendRequestOptions = {}): Observable<T> {
    return this.http.post<T>(url, body, {
      ...options,
      withCredentials: environment.useHttpCookies,
    });
  }

  put<T>(url: string, body: unknown, options: BackendRequestOptions = {}): Observable<T> {
    return this.http.put<T>(url, body, {
      ...options,
      withCredentials: environment.useHttpCookies,
    });
  }

  patch<T>(url: string, body: unknown, options: BackendRequestOptions = {}): Observable<T> {
    return this.http.patch<T>(url, body, {
      ...options,
      withCredentials: environment.useHttpCookies,
    });
  }

  delete<T>(url: string, options: BackendRequestOptions = {}): Observable<T> {
    return this.http.delete<T>(url, {
      ...options,
      withCredentials: environment.useHttpCookies,
    });
  }

  // ---- Service APIs ----

  addNewService(payload: CreateServiceRequest): Observable<ServiceItem> {
    return this.post<ServiceItem>(this.paths.services.addNew, payload);
  }

  getAllServices(): Observable<ServiceItem[]> {
    return this.get<ServiceItem[]>(this.paths.services.getAll);
  }

  getServiceById(id: string | number): Observable<ServiceItem> {
    return this.get<ServiceItem>(this.paths.services.getById(id));
  }

  updateServiceById(id: string | number, payload: UpdateServiceRequest): Observable<ServiceItem> {
    return this.put<ServiceItem>(this.paths.services.updateById(id), payload);
  }

  deleteServiceById(id: string | number): Observable<void> {
    return this.delete<void>(this.paths.services.deleteById(id));
  }
}
