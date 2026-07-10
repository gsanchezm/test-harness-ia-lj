import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseService } from '../core/BaseService';
import type { Credentials } from '../data/credentials';

// AuthService es el cliente de la API de autenticacion (tag Authentication).
// Endpoint confirmado en TEST_PLAN.md: POST /api/auth/login.
export class AuthService extends BaseService {
  protected readonly basePath = '/api/auth';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // POST /api/auth/login -> { access_token, token_type, username, behavior }.
  login(credentials: Credentials): Promise<APIResponse> {
    return this.post('/login', credentials);
  }
}
