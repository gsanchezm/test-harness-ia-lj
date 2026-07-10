import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseService } from '../core/BaseService';

// Campos editables del perfil segun UserProfileUpdate (todos opcionales).
export interface ProfileUpdateInput {
  full_name?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

// ProfileService: perfil editable del usuario autenticado (tag User Profile).
export class ProfileService extends BaseService {
  protected readonly basePath = '/api/users/me/profile';

  constructor(request: APIRequestContext) {
    super(request);
  }

  // GET /api/users/me/profile -> UserProfileDetails.
  getProfile(): Promise<APIResponse> {
    return this.get('');
  }

  // PATCH /api/users/me/profile -> perfil actualizado.
  updateProfile(update: ProfileUpdateInput): Promise<APIResponse> {
    return this.patch('', update);
  }
}
