import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseService } from '../core/BaseService';

// PizzaService: catalogo de pizzas (tag Pizzas).
// GET /api/pizzas requiere Bearer + cabecera X-Country-Code (la aporta el contexto).
export class PizzaService extends BaseService {
  protected readonly basePath = '/api/pizzas';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // GET /api/pizzas -> { pizzas[], country_code, currency }.
  getPizzas(): Promise<APIResponse> {
    return this.get('');
  }
}
