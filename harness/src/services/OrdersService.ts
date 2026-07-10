import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseService } from '../core/BaseService';

// Un item del carrito segun el esquema CartItem del OpenAPI.
export interface CartItemInput {
  pizza_id: string;
  quantity: number;
  size?: string;
  toppings?: string[];
}

// Cuerpo de POST /api/checkout segun CheckoutRequest (campos requeridos + US zip_code).
export interface CheckoutRequestInput {
  country_code: string;
  items: CartItemInput[];
  name: string;
  address: string;
  phone: string;
  payment_method?: string;
  zip_code?: string;
  tip?: number;
}

// OrdersService: checkout y consulta de ordenes (tag Orders).
// Requiere Bearer + X-Country-Code (aportados por el contexto).
export class OrdersService extends BaseService {
  protected readonly basePath = '/api';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // POST /api/checkout -> OrderSummary { order_id, total, items, ... }.
  checkout(body: CheckoutRequestInput): Promise<APIResponse> {
    return this.post('/checkout', body);
  }
}
