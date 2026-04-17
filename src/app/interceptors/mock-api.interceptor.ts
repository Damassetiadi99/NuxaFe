import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Observable, of, throwError, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { LogEntry } from '../models/log-entry.model';
import { ServiceItem, ServiceStatus } from '../models/service.model';

const SERVICE_NAMES = [
  'Gateway API',
  'Auth Service',
  'Billing Core',
  'Inventory Sync',
  'Notification Hub',
  'Data Pipeline',
  'Customer Portal',
  'Audit Trail'
];

const STATUS_ROTATION: ServiceStatus[] = ['UP', 'WARNING', 'DOWN'];

const servicesState: ServiceItem[] = SERVICE_NAMES.map((name, index) => ({
  id: `svc-${index + 1}`,
  name,
  version: `v${2 + (index % 3)}.${index + 1}.0`,
  status: index % 4 === 0 ? 'WARNING' : 'UP',
  lastHeartbeat: new Date(Date.now() - index * 20_000).toISOString()
}));

const logsState: Record<string, LogEntry[]> = Object.fromEntries(
  servicesState.map((service) => [service.id, buildInitialLogs(service.id)])
);

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) {
    return next(req);
  }

  const parsed = new URL(req.url, 'http://localhost');
  const forcedError = parsed.searchParams.get('error');
  const path = parsed.pathname;
  const delayMs = 300 + Math.floor(Math.random() * 700);

  return timer(delayMs).pipe(mergeMap(() => handleRequest(req, next, path, forcedError)));
};

function handleRequest(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  path: string,
  forcedError: string | null
): Observable<HttpEvent<unknown>> {
  if (forcedError === '404') {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 404,
          statusText: 'Not Found',
          url: req.url,
          error: { message: 'Forced 404 for resiliency demo.' }
        })
    );
  }

  if (forcedError === '500') {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 500,
          statusText: 'Internal Server Error',
          url: req.url,
          error: { message: 'Forced 500 for resiliency demo.' }
        })
    );
  }

  if (req.method === 'GET' && path === '/api/services') {
    mutateServiceStatuses();
    return of(new HttpResponse({ status: 200, body: clone(servicesState) }));
  }

  const logsMatch = path.match(/^\/api\/services\/([^/]+)\/logs$/);
  if (req.method === 'GET' && logsMatch) {
    const serviceId = logsMatch[1];
    const serviceExists = servicesState.some((service) => service.id === serviceId);

    if (!serviceExists) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            statusText: 'Not Found',
            url: req.url,
            error: { message: 'Service not found.' }
          })
      );
    }

    appendLiveLog(serviceId);
    return of(new HttpResponse({ status: 200, body: clone(logsState[serviceId]) }));
  }

  return next(req);
}

function mutateServiceStatuses(): void {
  const now = new Date().toISOString();

  for (const service of servicesState) {
    const shouldChange = Math.random() < 0.45;

    if (shouldChange) {
      service.status = nextStatus(service.status);
      appendLiveLog(service.id, `Status changed to ${service.status}`);
    }

    service.lastHeartbeat = now;
  }
}

function nextStatus(current: ServiceStatus): ServiceStatus {
  const currentIndex = STATUS_ROTATION.indexOf(current);
  const offset = 1 + Math.floor(Math.random() * 2);
  return STATUS_ROTATION[(currentIndex + offset) % STATUS_ROTATION.length];
}

function buildInitialLogs(serviceId: string): LogEntry[] {
  const entries: LogEntry[] = [];

  for (let index = 0; index < 6; index += 1) {
    entries.push({
      id: `${serviceId}-init-${index}`,
      timestamp: new Date(Date.now() - (index + 1) * 45_000).toISOString(),
      level: index % 3 === 0 ? 'WARN' : 'INFO',
      message: index % 3 === 0 ? 'Heartbeat latency elevated.' : 'Heartbeat received normally.'
    });
  }

  return entries;
}

function appendLiveLog(serviceId: string, customMessage?: string): void {
  const logs = logsState[serviceId] ?? [];
  const randomMessages = [
    'Circuit breaker opened for 2 downstream calls.',
    'Node autoscaling event completed.',
    'Health probe threshold exceeded briefly.',
    'Background queue drained successfully.',
    'Failover replica synchronized.'
  ];

  logs.unshift({
    id: `${serviceId}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    level: customMessage?.includes('DOWN') ? 'ERROR' : customMessage?.includes('WARNING') ? 'WARN' : 'INFO',
    message: customMessage ?? randomMessages[Math.floor(Math.random() * randomMessages.length)]
  });

  logsState[serviceId] = logs.slice(0, 10);
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
