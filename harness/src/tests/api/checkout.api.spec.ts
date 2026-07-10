import { test, expect } from '../../shared/fixtures';

// TEST_PLAN.md A6 (api, slice checkout): POST /api/checkout crea una orden.
test.describe('checkout (api)', () => {
  test('A6 POST /api/checkout devuelve una orden con total', async ({ pizzaService, ordersService }) => {
    const catalog = await (await pizzaService.getPizzas()).json();
    const pizzaId: string = catalog.pizzas[0].id;

    const res = await ordersService.checkout({
      country_code: 'US',
      items: [{ pizza_id: pizzaId, quantity: 1, size: 'small' }],
      name: 'QA Bot',
      address: '123 Test St',
      phone: '5551234567',
      zip_code: '10001',
      payment_method: 'card',
      tip: 0,
    });

    expect(res.status()).toBe(200);
    const order = await res.json();
    expect(order.order_id).toMatch(/^ORDER-/);
    expect(typeof order.total).toBe('number');
    expect(order.items).toHaveLength(1);
  });
});
