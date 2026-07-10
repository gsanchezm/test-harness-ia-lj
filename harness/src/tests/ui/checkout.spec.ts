import { test, expect } from '../../shared/fixtures';

// TEST_PLAN.md U6 (ui, slice checkout): comprar y llegar a la confirmacion.
// `checkoutFlow` ya llega autenticado; agrega una pizza y completa el checkout.
test.describe('checkout (ui)', () => {
  test('U6 realizar un pedido lleva a la pantalla de confirmacion', async ({ checkoutFlow, orderSuccess, page }) => {
    await checkoutFlow.placeStandardOrder('p01');

    await expect(page).toHaveURL(/\/order-success$/);
    await expect(orderSuccess.screen).toBeVisible();
    await expect(orderSuccess.orderId).toContainText('ORDER-');
  });
});
