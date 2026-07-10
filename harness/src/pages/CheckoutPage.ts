import type { Page, Locator } from '@playwright/test';
import { BasePage } from '../core/BasePage';

// Datos de tarjeta para el pago con tarjeta.
export interface CardDetails {
  holder: string;
  number: string;
  expiry: string;
  cvv: string;
}

// Datos de entrega (mercado US: zip requerido).
export interface DeliveryDetails {
  name: string;
  phone: string;
  address: string;
  zip: string;
}

// CheckoutPage: formulario de entrega + pago + propina + resumen de la orden.
// Nombre/telefono/direccion vienen precargados del perfil; en el mercado US
// el campo requerido adicional es zip_code.
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout';

  private readonly fullNameInput: Locator;
  private readonly phoneInput: Locator;
  private readonly addressInput: Locator;
  private readonly zipInput: Locator;
  private readonly cardHolder: Locator;
  private readonly cardNumber: Locator;
  private readonly cardExpiry: Locator;
  private readonly cardCvv: Locator;
  private readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.fullNameInput = page.getByTestId('full-name-desktop');
    this.phoneInput = page.getByTestId('phone-desktop');
    this.addressInput = page.getByTestId('address-desktop');
    this.zipInput = page.getByTestId('zip-code');
    this.cardHolder = page.getByTestId('card-holder');
    this.cardNumber = page.getByTestId('card-number');
    this.cardExpiry = page.getByTestId('card-expiry');
    this.cardCvv = page.getByTestId('card-cvv');
    this.placeOrderButton = page.getByTestId('place-order-btn-desktop');
  }

  protected async ready(): Promise<void> {
    await this.page.getByTestId('screen-checkout').waitFor({ state: 'visible' });
  }

  // Completa la entrega de forma explicita (no depende del autocompletado del perfil).
  async fillDelivery(delivery: DeliveryDetails): Promise<void> {
    await this.fullNameInput.fill(delivery.name);
    await this.phoneInput.fill(delivery.phone);
    await this.addressInput.fill(delivery.address);
    await this.zipInput.fill(delivery.zip);
  }

  async fillCard(card: CardDetails): Promise<void> {
    await this.cardHolder.fill(card.holder);
    await this.cardNumber.fill(card.number);
    await this.cardExpiry.fill(card.expiry);
    await this.cardCvv.fill(card.cvv);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
