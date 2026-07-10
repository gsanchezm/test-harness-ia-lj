import type { Page } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';
import { CheckoutPage, type CardDetails, type DeliveryDetails } from '../pages/CheckoutPage';

// Datos de entrega y pago de prueba para el mercado US (tarjeta ficticia; zip valido).
const US_DELIVERY: DeliveryDetails = {
  name: 'QA Bot',
  phone: '5551234567',
  address: '123 Test St',
  zip: '10001',
};
const TEST_CARD: CardDetails = {
  holder: 'QA Bot',
  number: '4111111111111111',
  expiry: '12/30',
  cvv: '123',
};

// CheckoutFlow orquesta el camino de compra end-to-end por UI:
// agrega una pizza al carrito y completa el checkout. Asume sesion iniciada.
export class CheckoutFlow {
  constructor(private readonly page: Page) {}

  // Deja una pizza en el carrito y realiza el pedido con datos US validos.
  async placeStandardOrder(pizzaId = 'p01'): Promise<void> {
    const catalog = await new CatalogPage(this.page).open();
    await catalog.addToCart(pizzaId, 'medium');

    const checkout = await new CheckoutPage(this.page).open();
    await checkout.fillDelivery(US_DELIVERY);
    await checkout.fillCard(TEST_CARD);
    await checkout.placeOrder();
  }
}
