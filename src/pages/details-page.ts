import { expect, type Locator, type Page } from '@playwright/test';

export type Customer = { name: string; email: string; phone?: string };

export class DetailsPage {
  readonly page: Page;
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly bookButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByLabel('Full name');
    this.email = page.getByLabel('Email');
    this.phone = page.getByLabel('Phone (optional)');
    this.bookButton = page.getByRole('button', { name: 'Book ticket' });
  }

  async book(seat: string, customer: Customer): Promise<void> {
    await expect(this.page.getByRole('heading', { name: `Seat ${seat}` })).toBeVisible();
    await this.name.fill(customer.name);
    await this.email.fill(customer.email);
    if (customer.phone) await this.phone.fill(customer.phone);
    await this.bookButton.click();
  }
}
