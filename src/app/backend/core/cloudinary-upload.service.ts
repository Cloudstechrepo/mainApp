import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminToastService } from './admin-toast.service';
import { SKIP_ERROR_TOAST } from './auth.interceptor';

export interface CloudinaryUploadResponse {
  asset_id?: string;
  public_id: string;
  version?: number;
  width?: number;
  height?: number;
  format?: string;
  resource_type?: string;
  original_filename?: string;
  bytes?: number;
  url: string;
  secure_url: string;
}

interface CloudinarySignatureResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable({ providedIn: 'root' })
export class CloudinaryUploadService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(AdminToastService);

  uploadImage(file: File, folder?: string): Observable<CloudinaryUploadResponse> {
    if (!file.type.startsWith('image/')) {
      const msg = 'Please select a valid image file (PNG, JPG, WEBP, SVG).';
      this.toast.warning(msg);
      return throwError(() => new Error(msg));
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const msg = 'Image size must be 5 MB or less.';
      this.toast.warning(msg);
      return throwError(() => new Error(msg));
    }

    const { cloudName, uploadPreset, folder: defaultFolder } = environment.cloudinary;
    if (
      !cloudName ||
      !uploadPreset ||
      cloudName === 'YOUR_CLOUD_NAME' ||
      uploadPreset === 'YOUR_UNSIGNED_PRESET'
    ) {
      const msg =
        'Configure cloudinary.cloudName and cloudinary.uploadPreset in environment files first.';
      this.toast.warning(msg, 5500);
      return throwError(() => new Error(msg));
    }

    const targetFolder = folder ?? defaultFolder;

    // Request a signed upload token from our server (using CLOUDINARY_URL),
    // falling back to unsigned upload only if the signature route is unavailable (404/405).
    return this.uploadSigned(file, targetFolder, uploadPreset).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404 || err.status === 405) {
          return this.uploadUnsigned(file, cloudName, uploadPreset, targetFolder);
        }
        return throwError(() => err);
      }),
      tap(() => {
        this.toast.success('Image uploaded to Cloudinary.');
      })
    );
  }

  private uploadSigned(
    file: File,
    folder: string | undefined,
    uploadPreset: string
  ): Observable<CloudinaryUploadResponse> {
    return this.http
      .post<CloudinarySignatureResponse>(
        '/cloudinary/signature',
        { folder, uploadPreset },
        { context: new HttpContext().set(SKIP_ERROR_TOAST, true) }
      )
      .pipe(
        switchMap(sig => {
          const signedData = new FormData();
          signedData.append('file', file);
          signedData.append('api_key', sig.apiKey);
          signedData.append('timestamp', String(sig.timestamp));
          signedData.append('signature', sig.signature);
          if (uploadPreset) {
            signedData.append('upload_preset', uploadPreset);
          }
          if (folder) {
            signedData.append('folder', folder);
          }

          const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(sig.cloudName)}/image/upload`;
          return this.http.post<CloudinaryUploadResponse>(uploadUrl, signedData, {
            withCredentials: false,
          });
        })
      );
  }

  private uploadUnsigned(
    file: File,
    cloudName: string,
    uploadPreset: string,
    folder?: string
  ): Observable<CloudinaryUploadResponse> {
    const unsignedData = new FormData();
    unsignedData.append('file', file);
    unsignedData.append('upload_preset', uploadPreset);
    if (folder) {
      unsignedData.append('folder', folder);
    }

    const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
    return this.http.post<CloudinaryUploadResponse>(uploadUrl, unsignedData, {
      withCredentials: false,
    });
  }
}
