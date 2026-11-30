import { expect, type Locator, type Page } from '@playwright/test';

export class SeatMapPage {
  readonly page: Page;
  readonly availableSeats: Locator;
  readonly pickedSeat: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.availableSeats = page.getByRole('radio', { disabled: false });
    this.pickedSeat = page.locator('output[name="picked"]');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
  }

  async chooseAvailableSeat(): Promise<string> {
    await expect(this.page.getByRole('radio').first()).toBeVisible();
    const count = await this.availableSeats.count();
    expect(count, 'at least one seat should be available').toBeGreaterThan(0);

    const seat = this.availableSeats.nth(Math.floor(Math.random() * count));
    const seatId = await seat.inputValue();
    await seat.check();
    await expect(this.pickedSeat).toHaveText(seatId);
    await this.continueButton.click();
    return seatId;
  }
}
