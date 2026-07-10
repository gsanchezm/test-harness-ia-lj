import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseService } from '../core/BaseService';

// CountriesService: mercados/monedas soportados (tag Countries). Endpoint publico.
export class CountriesService extends BaseService {
  protected readonly basePath = '/api/countries';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // GET /api/countries -> lista de CountryInfo (MX, US, CH, JP).
  getCountries(): Promise<APIResponse> {
    return this.get('');
  }
}
