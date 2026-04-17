import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest, merge, of, timer } from 'rxjs';
import { catchError, map, shareReplay, switchMap } from 'rxjs/operators';

import { LogEntry, LogsVm } from '../models/log-entry.model';
import { ErrorMode, ServiceItem, ServicesVm } from '../models/service.model';

@Injectable({
  providedIn: 'root'
})
export class MonitoringApiService {
  private readonly errorMode = new BehaviorSubject<ErrorMode>('none');
  private readonly manualRefresh = new BehaviorSubject<number>(0);

  private readonly poll$ = merge(timer(0, 15000), this.manualRefresh.asObservable());

  readonly errorMode$ = this.errorMode.asObservable();

  readonly servicesVm$: Observable<ServicesVm> = combineLatest([this.poll$, this.errorMode]).pipe(
    switchMap(([_, mode]) =>
      this.http.get<ServiceItem[]>(this.withErrorMode('/api/services', mode)).pipe(
        map((services) => ({
          services,
          error: null,
          lastUpdated: new Date().toISOString()
        })),
        catchError((error: HttpErrorResponse) =>
          of({
            services: [],
            error: this.describeError(error),
            lastUpdated: null
          })
        )
      )
    ),
    shareReplay(1)
  );

  constructor(private readonly http: HttpClient) {}

  setErrorMode(mode: ErrorMode): void {
    this.errorMode.next(mode);
  }

  refreshNow(): void {
    this.manualRefresh.next(Date.now());
  }

  getLogsVm(serviceId: string | null, mode: ErrorMode): Observable<LogsVm> {
    if (!serviceId) {
      return of({
        logs: [],
        loading: false,
        error: null
      });
    }

    return this.http.get<LogEntry[]>(this.withErrorMode(`/api/services/${serviceId}/logs`, mode)).pipe(
      map((logs) => ({
        logs,
        loading: false,
        error: null
      })),
      catchError((error: HttpErrorResponse) =>
        of({
          logs: [],
          loading: false,
          error: this.describeError(error)
        })
      )
    );
  }

  private withErrorMode(url: string, mode: ErrorMode): string {
    if (mode === 'none') {
      return url;
    }

    return `${url}?error=${mode}`;
  }

  private describeError(error: HttpErrorResponse): string {
    if (error.status === 404) {
      return 'Mock API mengembalikan 404: endpoint tidak ditemukan.';
    }

    if (error.status === 500) {
      return 'Mock API mengembalikan 500: terjadi kegagalan internal server.';
    }

    return 'Terjadi gangguan jaringan yang tidak diketahui.';
  }
}
