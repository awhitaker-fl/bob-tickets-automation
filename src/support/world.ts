import { setWorldConstructor, World } from '@cucumber/cucumber';
import type { BrowserContext, Page } from '@playwright/test';
import { ConcertsPage } from '../pages/concerts-page.ts';
import { ConfirmationPage } from '../pages/confirmation-page.ts';
import { DetailsPage } from '../pages/details-page.ts';
import { QueuePage } from '../pages/queue-page.ts';
import { SeatMapPage } from '../pages/seat-map-page.ts';

export class TicketsWorld extends World {
  context!: BrowserContext;
  page!: Page;
  seat?: string;

  get concertsPage() {
    return new ConcertsPage(this.page);
  }

  get queuePage() {
    return new QueuePage(this.page);
  }

  get seatMapPage() {
    return new SeatMapPage(this.page);
  }

  get detailsPage() {
    return new DetailsPage(this.page);
  }

  get confirmationPage() {
    return new ConfirmationPage(this.page);
  }
}

setWorldConstructor(TicketsWorld);
