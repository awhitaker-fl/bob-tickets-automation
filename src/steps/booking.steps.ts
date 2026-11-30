import { Given, Then, When, type DataTable } from '@cucumber/cucumber';
import { EXPECTED_WAIT, QUEUE_TIMEOUT } from '../pages/queue-page.ts';
import type { TicketsWorld } from '../support/world.ts';

Given('I am on the concerts page', async function (this: TicketsWorld) {
  await this.concertsPage.open();
});

When('I get tickets for {string}', async function (this: TicketsWorld, concert: string) {
  await this.concertsPage.getTickets(concert);
});

When('I wait my turn in the queue', { timeout: QUEUE_TIMEOUT + 10_000 }, async function (this: TicketsWorld) {
  const { startPosition, waitMs } = await this.queuePage.waitForTurn();
  const waitSeconds = (waitMs / 1000).toFixed(1);
  this.log(`Started the queue at position ${startPosition}, waited ${waitSeconds}s`);
  if (waitMs > EXPECTED_WAIT) {
    const warning = `WARNING: queue wait of ${waitSeconds}s exceeded the expected ${EXPECTED_WAIT / 1000}s, check the results and queue performance`;
    this.log(warning);
    console.warn(warning);
  }
});

When('I choose an available seat', async function (this: TicketsWorld) {
  this.seat = await this.seatMapPage.chooseAvailableSeat();
  this.log(`Chose seat ${this.seat}`);
});

When('I book the seat with my details', async function (this: TicketsWorld, details: DataTable) {
  const { name, email, phone } = details.rowsHash();
  await this.detailsPage.book(this.seat!, { name, email, phone });
});

Then('I should see my booking confirmation with a reference', async function (this: TicketsWorld) {
  const reference = await this.confirmationPage.getReference(this.seat!);
  this.log(`Booking reference ${reference}`);
});
