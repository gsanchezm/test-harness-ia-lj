import { test, expect } from '../../shared/fixtures';
import { PizzaService } from '../../services/PizzaService';
import { apiContext, DEFAULT_MARKET } from '../../shared/apiAuth';

// TEST_PLAN.md casos api del slice catalog: A3 (smoke), A4, A8.
test.describe('catalog (api)', () => {
  test('A3 @smoke GET /api/pizzas autenticado devuelve el catalogo', async ({ pizzaService }) => {
    const res = await pizzaService.getPizzas();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.pizzas)).toBe(true);
    expect(body.pizzas.length).toBeGreaterThan(0);
    expect(body.currency).toBeTruthy();
  });

  // A4 (anon): opta por su propio contexto con mercado pero sin token.
  test('A4 GET /api/pizzas sin token devuelve 403', async () => {
    const ctx = await apiContext({ market: DEFAULT_MARKET });
    try {
      const res = await new PizzaService(ctx).getPizzas();
      expect(res.status()).toBe(403);
    } finally {
      await ctx.dispose();
    }
  });

  test('A8 GET /api/countries lista los mercados soportados', async ({ countriesService }) => {
    const res = await countriesService.getCountries();
    expect(res.status()).toBe(200);
    const body = await res.json();
    const list = Array.isArray(body) ? body : body.countries;
    const codes = list.map((c: { code: string }) => c.code);
    expect(codes).toEqual(expect.arrayContaining(['MX', 'US', 'CH', 'JP']));
  });
});
