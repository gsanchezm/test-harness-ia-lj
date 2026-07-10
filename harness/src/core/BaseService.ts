import type { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from './env';

// Parametros de consulta admitidos por las peticiones GET.
type QueryParams = Record<string, string | number | boolean>;

// BaseService aplica el patron Template Method para los clientes de API:
// centraliza la construccion de URLs sobre env.apiUrl y expone verbos HTTP
// basicos. Cada servicio concreto solo declara su basePath.
export abstract class BaseService {
  protected constructor(protected readonly request: APIRequestContext) {}

  // Prefijo del recurso, por ejemplo "/api/orders".
  protected abstract readonly basePath: string;

  // Unica fuente de la URL absoluta: host del entorno + basePath + ruta.
  protected url(path = ''): string {
    return `${env.apiUrl}${this.basePath}${path}`;
  }

  protected get(path = '', params?: QueryParams): Promise<APIResponse> {
    return this.request.get(this.url(path), { params });
  }

  protected post(path = '', data?: unknown): Promise<APIResponse> {
    return this.request.post(this.url(path), { data });
  }

  protected put(path = '', data?: unknown): Promise<APIResponse> {
    return this.request.put(this.url(path), { data });
  }

  protected patch(path = '', data?: unknown): Promise<APIResponse> {
    return this.request.patch(this.url(path), { data });
  }

  protected delete(path = ''): Promise<APIResponse> {
    return this.request.delete(this.url(path));
  }
}
