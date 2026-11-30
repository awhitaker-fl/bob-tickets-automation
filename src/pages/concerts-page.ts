import { expect, type Locator, type Page } from '@playwright/test';

export class ConcertsPage {
  readonly page: Page;
  readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Pick a concert' });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.heading).toBeVisible();
  }

  async getTickets(concert: string): Promise<void> {
    const card = this.page.locator('.card').filter({ has: this.page.getByRole('heading', { name: concert }) });
    await card.getByRole('link', { name: 'Get tickets' }).click();
  }
}
