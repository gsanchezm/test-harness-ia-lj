import { test, expect } from '../../shared/fixtures';
import { STANDARD_USER } from '../../data/credentials';

// TEST_PLAN.md casos de API para el slice auth (endpoint POST /api/auth/login).
// `authService` usa el request nativo (sin auth): el login es publico.
test.describe('auth (api)', () => {
  // A1 (smoke): credenciales validas -> 200 con token y comportamiento.
  test('A1 @smoke login valido devuelve token y behavior standard', async ({ authService }) => {
    const res = await authService.login(STANDARD_USER);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.access_token).toBeTruthy();
    expect(body.token_type).toBe('bearer');
    expect(body.username).toBe(STANDARD_USER.username);
    expect(body.behavior).toBe('standard');
  });

  // A2: credenciales invalidas -> 401 sin token (status confirmado por probe).
  test('A2 credenciales invalidas devuelven 401 sin token', async ({ authService }) => {
    const res = await authService.login({ username: STANDARD_USER.username, password: 'wrong-password' });

    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.access_token).toBeUndefined();
  });
});
