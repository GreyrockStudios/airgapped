export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  services: ServiceStatus[];
  uptime: number;
  lastChecked: string;
}

export interface ServiceStatus {
  name: string;
  status: 'online' | 'warning' | 'offline';
  responseTime: number;
  uptime: number;
  version: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  details: Record<string, unknown>;
  ipAddress: string;
  timestamp: string;
}

export interface ComplianceResult {
  framework: string;
  score: number;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  lastAssessed: string;
}

export interface BillingInfo {
  plan: string;
  credits: number;
  usedCredits: number;
  period: string;
  nextBillingDate: string;
}
