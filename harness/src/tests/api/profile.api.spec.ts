import { test, expect } from '../../shared/fixtures';
import { STANDARD_USER } from '../../data/credentials';

// TEST_PLAN.md casos api del slice profile: A5 (smoke), A7.
// El contexto autenticado es worker-scoped (no se dispone por test).
test.describe('profile (api)', () => {
  test('A5 @smoke GET /api/users/me/profile devuelve el perfil del usuario', async ({ profileService }) => {
    const res = await profileService.getProfile();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.username).toBe(STANDARD_USER.username);
  });

  // Escribe sobre `address` (no `notes`) para no cruzarse con U7 (que edita `notes`);
  // asi ambas specs de perfil son independientes incluso en paralelo. Ningun test asevera
  // el valor de `address` (A5 solo mira username; U6 completa su propia direccion).
  test('A7 PATCH /api/users/me/profile actualiza la direccion', async ({ profileService }) => {
    const original = (await (await profileService.getProfile()).json()).address ?? null;
    const probe = `123 QA Ave ${Date.now()}`;

    try {
      const res = await profileService.updateProfile({ address: probe });
      expect(res.status()).toBe(200);
      expect((await res.json()).address).toBe(probe);
    } finally {
      // Restaura el valor original aunque falle el assert (libera el estado compartido).
      await profileService.updateProfile({ address: original });
    }
  });
});
