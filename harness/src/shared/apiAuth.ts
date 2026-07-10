import { request as apiRequestFactory, type APIRequestContext } from '@playwright/test';
import { AuthService } from '../services/AuthService';
import { STANDARD_USER, type Credentials } from '../data/credentials';

// Mercado por defecto del SUT (el backend exige la cabecera X-Country-Code en
// endpoints como /api/pizzas y /api/cart; valores validos: MX, US, CH, JP).
export const DEFAULT_MARKET = 'US';

// Obtiene un access_token via POST /api/auth/login usando un contexto efimero.
export async function getAccessToken(credentials: Credentials = STANDARD_USER): Promise<string> {
  const anon = await apiRequestFactory.newContext();
  try {
    const res = await new AuthService(anon).login(credentials);
    const body = await res.json();
    return body.access_token as string;
  } finally {
    await anon.dispose();
  }
}

// Crea un APIRequestContext con cabeceras opcionales: Bearer y/o mercado.
// Las cabeceras viajan a nivel de contexto, por eso los Service quedan agnosticos.
export async function apiContext(
  opts: { token?: string; market?: string } = {},
): Promise<APIRequestContext> {
  const extraHTTPHeaders: Record<string, string> = {};
  if (opts.token) extraHTTPHeaders.Authorization = `Bearer ${opts.token}`;
  if (opts.market) extraHTTPHeaders['X-Country-Code'] = opts.market;
  return apiRequestFactory.newContext({ extraHTTPHeaders });
}
