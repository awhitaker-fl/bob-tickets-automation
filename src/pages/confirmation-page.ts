import { expect, type Locator, type Page } from '@playwright/test';

export class ConfirmationPage {
  readonly heading: Locator;
  readonly seat: Locator;
  readonly reference: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: "You're going!" });
    this.seat = this.stat(page, 'Seat');
    this.reference = this.stat(page, 'Reference');
  }

  async getReference(seat: string): Promise<string> {
    await expect(this.heading).toBeVisible();
    await expect(this.seat).toHaveText(seat);
    await expect(this.reference).toHaveText(/^[A-Z0-9]{8}$/);
    return this.reference.innerText();
  }

  private stat(page: Page, title: string): Locator {
    return page
      .locator('.stat')
      .filter({ has: page.locator('.stat-title', { hasText: title }) })
      .locator('.stat-value');
  }
}
