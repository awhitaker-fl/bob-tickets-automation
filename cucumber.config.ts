import type { IConfiguration } from '@cucumber/cucumber';

export default {
  paths: ['features/**/*.feature'],
  import: ['src/**/*.ts'],
  format: ['pretty', 'html:reports/cucumber-report.html'],
  strict: true,
} satisfies Partial<IConfiguration>;
