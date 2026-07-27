export interface Module {
  id: string;
  name: string;
  displayName: string;
  description: string;
  version: string;
  icon: string;
  category: string;
  enabled: boolean;
  installed: boolean;
  config: ModuleConfig;
  dependencies: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ModuleConfig {
  [key: string]: string | number | boolean | ModuleConfig;
}

export interface ModuleInstallRequest {
  moduleId: string;
  config?: ModuleConfig;
}

export interface ModuleUpdateRequest {
  moduleId: string;
  config?: ModuleConfig;
  enabled?: boolean;
}
