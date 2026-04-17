export type ServiceStatus = 'UP' | 'DOWN' | 'WARNING';

export interface ServiceItem {
  id: string;
  name: string;
  version: string;
  status: ServiceStatus;
  lastHeartbeat: string;
}

export type ErrorMode = 'none' | '404' | '500';

export interface ServicesVm {
  services: ServiceItem[];
  error: string | null;
  lastUpdated: string | null;
}
