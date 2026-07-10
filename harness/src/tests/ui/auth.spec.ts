import { test, expect } from '../../shared/fixtures';

// TEST_PLAN.md S1 (smoke, ui, slice auth):
// standard_user / pizza123 inicia sesion y aterriza en /catalog.
// Usa el fixture authFlow SIN sesion previa: este slice es el que prueba el login.
test.describe('auth (ui)', () => {
  test('S1 @smoke standard_user inicia sesion y llega al catalogo', async ({ authFlow, page }) => {
    await authFlow.loginAsStandardUser();

    // El login enruta al catalogo; toHaveURL auto-espera la navegacion.
    await expect(page).toHaveURL(/\/catalog$/);
  });
});
