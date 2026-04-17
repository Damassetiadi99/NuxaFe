export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  level: 'INFO' | 'WARN' | 'ERROR';
}

export interface LogsVm {
  logs: LogEntry[];
  loading: boolean;
  error: string | null;
}
