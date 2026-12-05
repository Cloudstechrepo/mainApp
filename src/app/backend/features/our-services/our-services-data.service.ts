import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BACKEND_API_PATH } from '../../core/backend-api-path';

export interface ServiceFormPayload {
  name: string;
  description: string;
  slug: string;
  serviceImage: string;
  ipAddress?: string;
}

export interface ServiceRecord extends ServiceFormPayload {
  id: string | number;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiEnvelope<T> {
  data?: T;
  items?: T;
  result?: T;
}

@Injectable({ providedIn: 'root' })
export class OurServicesDataService {
  private readonly http = inject(HttpClient);
  private readonly paths = BACKEND_API_PATH.services;

  getAllServices(): Observable<ServiceRecord[]> {
    return this.http
      .get<ServiceRecord[] | ApiEnvelope<ServiceRecord[]>>(this.paths.getAll, {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(map(res => this.unwrapList(res)));
  }

  getServiceById(id: string | number): Observable<ServiceRecord> {
    return this.http
      .get<ServiceRecord | ApiEnvelope<ServiceRecord>>(this.paths.getById(id), {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(map(res => this.unwrapItem(res)));
  }

  addNewService(payload: ServiceFormPayload): Observable<ServiceRecord> {
    const body = { ...payload, ipAddress: payload.ipAddress ?? '' };
    return this.http
      .post<ServiceRecord | ApiEnvelope<ServiceRecord>>(this.paths.addNew, body, {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(map(res => this.unwrapItem(res)));
  }

  updateServiceById(id: string | number, payload: ServiceFormPayload): Observable<ServiceRecord> {
    const body = { ...payload, ipAddress: payload.ipAddress ?? '' };
    return this.http
      .put<ServiceRecord | ApiEnvelope<ServiceRecord>>(this.paths.updateById(id), body, {
        withCredentials: environment.useHttpCookies,
      })
      .pipe(map(res => this.unwrapItem(res)));
  }

  deleteServiceById(id: string | number): Observable<void> {
    return this.http.delete<void>(this.paths.deleteById(id), {
      withCredentials: environment.useHttpCookies,
    });
  }

  private unwrapList(res: ServiceRecord[] | ApiEnvelope<ServiceRecord[]>): ServiceRecord[] {
    if (Array.isArray(res)) return res;
    if (res && typeof res === 'object') {
      if (Array.isArray(res.data)) return res.data;
      if (Array.isArray(res.items)) return res.items;
      if (Array.isArray(res.result)) return res.result;
    }
    return [];
  }

  private unwrapItem(res: ServiceRecord | ApiEnvelope<ServiceRecord>): ServiceRecord {
    if (res && typeof res === 'object' && !('name' in res)) {
      return (res.data ?? res.result ?? res) as ServiceRecord;
    }
    return res as ServiceRecord;
  }
}
