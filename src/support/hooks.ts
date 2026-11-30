import {
  After,
  AfterAll,
  AfterStep,
  Before,
  BeforeAll,
  BeforeStep,
  setDefaultTimeout,
  Status,
} from '@cucumber/cucumber';
import { chromium, type Browser } from '@playwright/test';
import type { TicketsWorld } from './world.ts';

const BASE_URL = 'https://tickets.bob-productions.dev';

// PWDEBUG pauses in the Playwright Inspector, so step timeouts are disabled while debugging
setDefaultTimeout(process.env.PWDEBUG ? -1 : 30_000);

let browser: Browser;

BeforeAll(async () => {
  browser = await chromium.launch({ headless: !process.env.HEADED });
});

Before(async function (this: TicketsWorld, { pickle }) {
  this.context = await browser.newContext({ baseURL: BASE_URL });
  await this.context.tracing.start({ title: pickle.name, screenshots: true, snapshots: true, sources: true });
  this.page = await this.context.newPage();
});

BeforeStep(async function (this: TicketsWorld, { pickleStep, gherkinDocument }) {
  const steps = gherkinDocument.feature?.children.flatMap(child => child.scenario?.steps ?? []) ?? [];
  const keyword = steps.find(step => pickleStep.astNodeIds.includes(step.id))?.keyword.trim();
  await this.context.tracing.group(`${keyword} ${pickleStep.text}`);
});

AfterStep(async function (this: TicketsWorld) {
  await this.context.tracing.groupEnd();
});

After(async function (this: TicketsWorld, { pickle, result }) {
  if (result?.status === Status.FAILED) {
    this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
  }
  if (process.env.PWDEBUG) await this.page.pause();
  const tracePath = `reports/traces/${pickle.name.toLowerCase().replaceAll(/\W+/g, '-')}.zip`;
  await this.context.tracing.stop({ path: tracePath });
  this.log(`Trace: pnpm trace ${tracePath}`);
  await this.context.close();
});

AfterAll(async () => {
  await browser.close();
});
