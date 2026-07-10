import { test, expect } from '../../shared/fixtures';

// TEST_PLAN.md casos ui del slice catalog: S3 (smoke), U4, U5.
// El fixture `catalogPage` ya llega autenticado y con el catalogo abierto.
test.describe('catalog (ui)', () => {
  test('S3 @smoke el catalogo lista pizzas con nombre y precio', async ({ catalogPage }) => {
    expect(await catalogPage.visibleCardCount()).toBeGreaterThan(0);
    await expect(catalogPage.price('p01')).toBeVisible();
    await expect(catalogPage.price('p01')).toContainText('$');
  });

  test('U4 agregar una pizza actualiza el carrito', async ({ catalogPage }) => {
    await catalogPage.addToCart('p01', 'medium');

    await expect(catalogPage.cartItem('p01')).toBeVisible();
    await expect(catalogPage.cartCount()).toHaveText('1');
    await expect(catalogPage.cartTotal).toBeVisible();
  });

  test('U5 filtros por categoria y busqueda acotan el listado', async ({ catalogPage }) => {
    const all = await catalogPage.visibleCardCount();
    expect(all).toBeGreaterThan(0);

    await catalogPage.selectCategory('popular');
    await expect.poll(() => catalogPage.visibleCardCount()).toBeLessThan(all);
    expect(await catalogPage.visibleCardCount()).toBeGreaterThan(0);

    await catalogPage.selectCategory('all');
    await expect.poll(() => catalogPage.visibleCardCount()).toBe(all);

    await catalogPage.search('Margherita');
    await expect.poll(() => catalogPage.visibleCardCount()).toBeLessThan(all);
    await expect(catalogPage.price('p01')).toBeVisible();
  });
});
