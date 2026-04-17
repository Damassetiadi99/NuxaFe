import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map, shareReplay, startWith, switchMap } from 'rxjs/operators';

import { ErrorMode, ServiceItem } from './models/service.model';
import { MonitoringApiService } from './services/monitoring-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly errorModeOptions: ErrorMode[] = ['none', '404', '500'];

  private readonly selectedServiceId = new BehaviorSubject<string | null>(null);

  readonly servicesVm$ = this.monitoringApi.servicesVm$.pipe(shareReplay(1));
  readonly errorMode$ = this.monitoringApi.errorMode$;

  readonly selectedService$ = combineLatest([this.servicesVm$, this.selectedServiceId]).pipe(
    map(([vm, selectedId]) => vm.services.find((service) => service.id === selectedId) ?? null),
    shareReplay(1)
  );

  readonly logsVm$ = combineLatest([this.selectedServiceId, this.errorMode$]).pipe(
    switchMap(([serviceId, mode]) =>
      this.monitoringApi.getLogsVm(serviceId, mode).pipe(
        startWith({ logs: [], loading: true, error: null })
      )
    )
  );

  readonly summary$ = this.servicesVm$.pipe(
    map((vm) => ({
      total: vm.services.length,
      up: vm.services.filter((service) => service.status === 'UP').length,
      down: vm.services.filter((service) => service.status === 'DOWN').length,
      warning: vm.services.filter((service) => service.status === 'WARNING').length
    }))
  );

  constructor(private readonly monitoringApi: MonitoringApiService) {
    this.servicesVm$.subscribe((vm) => {
      const current = this.selectedServiceId.value;
      const stillExists = vm.services.some((service) => service.id === current);

      if (!stillExists) {
        this.selectedServiceId.next(vm.services[0]?.id ?? null);
      }
    });
  }

  selectService(serviceId: string): void {
    this.selectedServiceId.next(serviceId);
  }

  setErrorMode(mode: ErrorMode): void {
    this.monitoringApi.setErrorMode(mode);
    this.monitoringApi.refreshNow();
  }

  refreshNow(): void {
    this.monitoringApi.refreshNow();
  }

  statusPillClass(status: ServiceItem['status']): string {
    if (status === 'UP') {
      return 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200';
    }

    if (status === 'WARNING') {
      return 'border-amber-500/70 bg-amber-500/15 text-amber-200';
    }

    return 'animate-status-pulse border-rose-500/70 bg-rose-500/15 text-rose-200';
  }

  serviceRowClass(status: ServiceItem['status']): string {
    if (status === 'UP') {
      return 'border-l-4 border-l-emerald-400/80';
    }

    if (status === 'WARNING') {
      return 'border-l-4 border-l-amber-400/80';
    }

    return 'border-l-4 border-l-rose-400/90';
  }

  logLevelClass(level: 'INFO' | 'WARN' | 'ERROR'): string {
    if (level === 'INFO') {
      return 'text-sky-300';
    }

    if (level === 'WARN') {
      return 'text-amber-300';
    }

    return 'text-rose-300';
  }

  trackById(_: number, item: ServiceItem): string {
    return item.id;
  }
}
