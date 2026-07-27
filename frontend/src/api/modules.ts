import client from './client';
import type { Module, ModuleInstallRequest, ModuleUpdateRequest } from '../types/modules';

export const modulesApi = {
  getModules: () =>
    client.get<Module[]>('/modules').then((r) => r.data),

  getModule: (id: string) =>
    client.get<Module>(`/modules/${id}`).then((r) => r.data),

  installModule: (data: ModuleInstallRequest) =>
    client.post<Module>('/modules/install', data).then((r) => r.data),

  updateModule: (data: ModuleUpdateRequest) =>
    client.patch<Module>(`/modules/${data.moduleId}`, data).then((r) => r.data),

  uninstallModule: (id: string) =>
    client.delete(`/modules/${id}`).then((r) => r.data),

  toggleModule: (id: string, enabled: boolean) =>
    client.patch<Module>(`/modules/${id}`, { enabled }).then((r) => r.data),
};
