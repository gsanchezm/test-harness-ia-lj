import { test, expect } from '../../shared/fixtures';
import { STANDARD_USER } from '../../data/credentials';

// TEST_PLAN.md S2 (smoke, ui, slice menu): navegacion compartida (MenuPage).
// El fixture `menu` ya llega autenticado en /catalog.
test.describe('menu (ui)', () => {
  test('S2 @smoke la navegacion enruta, muestra el usuario y cierra sesion', async ({ menu, page }) => {
    await expect(menu.username(STANDARD_USER.username)).toBeVisible();

    await menu.goToCheckout();
    await expect(page).toHaveURL(/\/checkout$/);

    await menu.goToProfile();
    await expect(page).toHaveURL(/\/profile$/);

    await menu.goToCatalog();
    await expect(page).toHaveURL(/\/catalog$/);

    await menu.logout();
    await expect(page).toHaveURL(/\/$/);
  });
});
