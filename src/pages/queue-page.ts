import { expect, type Locator, type Page } from '@playwright/test';

export const QUEUE_TIMEOUT = 5 * 60000;
export const EXPECTED_WAIT = 30000;

export class QueuePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly position: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: "You're in the queue" });
    this.position = page.locator('.stat-value[aria-live]');
  }

  async waitForTurn(): Promise<{ startPosition: number; waitMs: number }> {
    await expect(this.page).toHaveURL(/\/queue\//);
    await expect(this.heading).toBeVisible();
    const startPosition = Number(await this.position.innerText());
    const start = Date.now();
    await this.page.waitForURL(/\/seats\//, { timeout: QUEUE_TIMEOUT });
    return { startPosition, waitMs: Date.now() - start };
  }
}
