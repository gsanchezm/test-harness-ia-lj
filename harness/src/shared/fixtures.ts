import { test as base, expect, type Page, type APIRequestContext } from '@playwright/test';
import { AuthFlow } from '../flows/AuthFlow';
import { CheckoutFlow } from '../flows/CheckoutFlow';
import { MenuPage } from '../pages/MenuPage';
import { CatalogPage } from '../pages/CatalogPage';
import { ProfilePage } from '../pages/ProfilePage';
import { OrderSuccessPage } from '../pages/OrderSuccessPage';
import { AuthService } from '../services/AuthService';
import { PizzaService } from '../services/PizzaService';
import { CountriesService } from '../services/CountriesService';
import { OrdersService } from '../services/OrdersService';
import { ProfileService } from '../services/ProfileService';
import { getAccessToken, apiContext, DEFAULT_MARKET } from './apiAuth';

// fixtures.ts es el punto de inyeccion de dependencias (DI) del harness.
// Entrega a cada spec objetos de slice listos para usar. La logica de cada slice vive
// en sus pages/flows/services; aqui solo se cablea su construccion.

// Nivel worker: se autentica UNA vez por worker y se reutiliza el contexto de API
// (Bearer + X-Country-Code=US) en todas las specs de ese worker.
type WorkerFixtures = {
  apiToken: string;
  api: APIRequestContext;
};

// Nivel test: objetos por slice. Los de UI que dependen de `loggedIn` llegan
// autenticados como standard_user; `authFlow` NO inicia sesion (lo prueba el slice auth).
type SliceFixtures = {
  loggedIn: Page;
  authFlow: AuthFlow;
  menu: MenuPage;
  catalogPage: CatalogPage;
  checkoutFlow: CheckoutFlow;
  orderSuccess: OrderSuccessPage;
  profilePage: ProfilePage;
  authService: AuthService;
  pizzaService: PizzaService;
  countriesService: CountriesService;
  ordersService: OrdersService;
  profileService: ProfileService;
};

export const test = base.extend<SliceFixtures, WorkerFixtures>({
  // --- worker (API autenticada) ---
  apiToken: [
    async ({}, use) => {
      await use(await getAccessToken());
    },
    { scope: 'worker' },
  ],
  api: [
    async ({ apiToken }, use) => {
      const ctx = await apiContext({ token: apiToken, market: DEFAULT_MARKET });
      await use(ctx);
      await ctx.dispose();
    },
    { scope: 'worker' },
  ],

  // --- UI (autenticadas via loggedIn) ---
  loggedIn: async ({ page }, use) => {
    await new AuthFlow(page).loginAsStandardUser();
    await use(page);
  },
  authFlow: async ({ page }, use) => {
    await use(new AuthFlow(page));
  },
  menu: async ({ loggedIn }, use) => {
    await use(new MenuPage(loggedIn));
  },
  catalogPage: async ({ loggedIn }, use) => {
    await use(await new CatalogPage(loggedIn).open());
  },
  checkoutFlow: async ({ loggedIn }, use) => {
    await use(new CheckoutFlow(loggedIn));
  },
  orderSuccess: async ({ page }, use) => {
    await use(new OrderSuccessPage(page));
  },
  profilePage: async ({ loggedIn }, use) => {
    await use(await new ProfilePage(loggedIn).open());
  },

  // --- API (servicios listos): anon usa el request nativo; autenticados usan `api` ---
  authService: async ({ request }, use) => {
    await use(new AuthService(request));
  },
  countriesService: async ({ request }, use) => {
    await use(new CountriesService(request));
  },
  pizzaService: async ({ api }, use) => {
    await use(new PizzaService(api));
  },
  ordersService: async ({ api }, use) => {
    await use(new OrdersService(api));
  },
  profileService: async ({ api }, use) => {
    await use(new ProfileService(api));
  },
});

export { expect };
