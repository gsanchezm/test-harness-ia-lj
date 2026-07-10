import type { Page, Locator } from '@playwright/test';

// OrderSuccessPage: pantalla de confirmacion tras un checkout exitoso (/order-success).
// Resultado del slice checkout; no se navega directo, se llega tras Place Order.
export class OrderSuccessPage {
  readonly screen: Locator;
  readonly title: Locator;
  readonly orderId: Locator;

  constructor(page: Page) {
    this.screen = page.getByTestId('screen-order-success');
    this.title = page.getByTestId('order-success-title-desktop');
    this.orderId = page.getByTestId('order-id');
  }
}
