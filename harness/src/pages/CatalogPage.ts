import type { Page, Locator } from '@playwright/test';
import { BasePage } from '../core/BasePage';

// Categorias disponibles en el catalogo (sufijo del test id category-<key>).
export type CatalogCategory = 'all' | 'popular' | 'veggie' | 'meat' | 'sides';

// Tamanos del personalizador (sufijo del test id size-<key>).
export type PizzaSize = 'small' | 'medium' | 'large' | 'family';

// CatalogPage: listado de pizzas, buscador, filtros por categoria,
// personalizador (tamano/toppings) y carrito lateral.
export class CatalogPage extends BasePage {
  protected readonly path = '/catalog';

  private readonly searchInput: Locator;
  readonly cartTotal: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('search-pizza-desktop');
    this.cartTotal = page.getByTestId('cart-total-value');
  }

  protected async ready(): Promise<void> {
    await this.page.getByTestId('screen-catalog').waitFor({ state: 'visible' });
  }

  // Todas las tarjetas de pizza visibles (variante desktop).
  // Nota: se usa un selector por atributo de test id (no getByTestId) porque hay que
  // hacer match por prefijo/sufijo para contar todas las tarjetas; getByTestId solo
  // acepta id exacto. El selector es estable (basado en data-testid) y vive en el POM.
  cards(): Locator {
    return this.page.locator('[data-testid^="pizza-card-"][data-testid$="-desktop"]');
  }

  async visibleCardCount(): Promise<number> {
    return this.cards().count();
  }

  price(pizzaId: string): Locator {
    return this.page.getByTestId(`pizza-price-${pizzaId}`);
  }

  cartItem(pizzaId: string): Locator {
    return this.page.getByTestId(`cart-item-${pizzaId}`);
  }

  cartCount(): Locator {
    return this.page.getByTestId('nav-cart-count');
  }

  async selectCategory(category: CatalogCategory): Promise<void> {
    await this.page.getByTestId(`category-${category}`).click();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  // Abre el personalizador de una pizza, elige tamano (obligatorio) y confirma.
  async addToCart(pizzaId: string, size: PizzaSize = 'medium'): Promise<void> {
    await this.page.getByTestId(`add-to-cart-${pizzaId}-desktop`).click();
    await this.page.getByTestId(`size-${size}`).click();
    await this.page.getByTestId('confirm-add-to-cart').click();
  }
}
