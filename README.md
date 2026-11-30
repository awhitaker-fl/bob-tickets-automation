# Bob Tickets Automation

## Description

An automated end-to-end test for the [Bob Tickets](https://tickets.bob-productions.dev/) demo app, written in TypeScript with [Cucumber](https://github.com/cucumber/cucumber-js) and [Playwright](https://playwright.dev/).

The scenario books one concert ticket in a single unattended pass: pick a concert, wait in the queue, choose an available seat, enter details, then assert "You're going!" and capture the booking reference. See the [guidance](https://tickets.bob-productions.dev/guidance) for the full specification.

## Prerequisites

- [Git](https://git-scm.com/)
- macOS or Linux with zsh or bash, or Windows with PowerShell
- [Homebrew](https://brew.sh/) on macOS (optional, used to install fnm)

## Setup

1. **Install [fnm](https://github.com/Schniz/fnm)** (Fast Node Manager):

   ```sh
   brew install fnm                                  # macOS
   curl -fsSL https://fnm.vercel.app/install | bash  # or macOS / Linux
   winget install Schniz.fnm                         # Windows (PowerShell)
   ```

2. **Set up your shell**, then open a new terminal:

   - zsh: add `eval "$(fnm env --use-on-cd --shell zsh)"` to `~/.zshrc`
   - bash: add `eval "$(fnm env --use-on-cd --shell bash)"` to `~/.bashrc`
   - PowerShell: add `fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression` to your profile (run `notepad $PROFILE`, creating the file if prompted)

3. **Clone the repository**:

   ```sh
   git clone https://github.com/awhitaker-fl/bob-tickets-automation.git
   cd bob-tickets-automation
   ```

4. **Install Node.js** at the version pinned in `.node-version`:

   ```sh
   fnm install
   fnm use
   node --version # v24.19.0
   ```

5. **Enable pnpm** with Corepack (answer `Y` if asked to download it):

   ```sh
   corepack enable pnpm
   pnpm --version # 10.28.2
   ```

6. **Install the dependencies and the Chromium browser**:

   ```sh
   pnpm install
   pnpm exec playwright install chromium
   ```

## Usage

Run the test (headless by default):

```sh
pnpm test
```

| Option                                     | Description                                                  |
| ------------------------------------------ | ------------------------------------------------------------ |
| `HEADED=1 pnpm test`                       | Watch the run in a visible Chromium window                   |
| `PWDEBUG=1 pnpm test`                      | Step through in the Playwright Inspector, pausing at the end |
| `pnpm trace reports/traces/<scenario>.zip` | Open a run's trace, grouped by Given/When/Then step          |
| `pnpm typecheck`                           | Type checks the project with tsc                             |
| `pnpm format`                              | Formats the project with Prettier                            |

On Windows PowerShell, set the variables first instead, e.g. `$env:HEADED=1; pnpm test` (clear with `Remove-Item Env:HEADED`).

The console shows each step with the queue start position, the chosen seat and the booking reference. An HTML report is written to `reports/cucumber-report.html`, with a full-page screenshot attached if a scenario fails. Every scenario also records a Playwright trace in `reports/traces/`.

## How the Test Works

[book-ticket.feature](features/book-ticket.feature) describes the journey in Gherkin. Each step calls one page object in [src/pages](src/pages), and the [world](src/support/world.ts) carries the page and the chosen seat between steps.

### Queue

The queue starts at a random position and counts down via HTMX polling, then redirects to the seat map. [QueuePage](src/pages/queue-page.ts) checks it is on `/queue/…`, reads the starting position (logged for the report), then waits for the URL to become `/seats/…`. There are no sleeps: the step finishes the moment the app redirects, so a short queue is fast and a long one still passes. The wait is timed:

- Over 30s (the spec states ~10s), the test still passes but logs a `WARNING` to the console and the HTML report so slow queues are visible to whoever analyses the results.
- Over 5 minutes, the step fails with a timeout rather than hanging.

### Random seat availability

[SeatMapPage](src/pages/seat-map-page.ts) never names a seat. It finds every seat radio that is not disabled (`getByRole('radio', { disabled: false })`), asserts at least one exists, and checks one at random. The seat ID is read from the radio's value and then verified at every later stage:

1. The seat map's "Seat:" output shows the chosen seat before clicking **Continue**.
2. The details page heading is `Seat <id>`.
3. The confirmation shows the same seat next to the reference.

Picking at random rather than the first free seat spreads coverage across the whole arena (pit and all blocks) over many runs, and the seat is logged so any failure can be traced.

### Confirmation

[ConfirmationPage](src/pages/confirmation-page.ts) asserts "You're going!" is shown, the seat matches, and the Reference is 8 uppercase alphanumeric characters, then returns it to the step, which logs it to the console and the HTML report.

## Assumptions

- The live demo at `https://tickets.bob-productions.dev` is the system under test, and bookings are mocked so running the test repeatedly is harmless.
- The concert ("Tired of Tires") and customer details are fixed test data in the feature file; only the queue and seats are dynamic.
- The reference format (8 uppercase hex/alphanumeric characters) is inferred from observed runs, not a documented contract.
- At least one seat is always available. If none were, the test fails with "at least one seat should be available".

## Known Limitations

- A single scenario in Chromium only, run against a shared live environment, so it depends on network and site availability.
- Seat choice is random, so a seat-specific bug would show up intermittently. The chosen seat is logged to make this reproducible.
- No validation (negative) paths are covered, e.g. a missing name or an invalid email.

## What I'd Improve With More Time

- Scenario Outline over every concert, and negative scenarios for the details form validation.
- add in a wait time tracker for queue, which then gets added to a database within reports that calculates the average queue time across all previous runs.
- Assert the queue position actually counts down and the progress bar advances, not only that it redirects.
- Run in Firefox and WebKit, in parallel, with Playwright traces attached on failure.
- Generate customer details per run (e.g. faker) and move environment config into a validated `.env`.

## CI/CD

The [Cucumber Tests](.github/workflows/cucumber.yml) GitHub Actions workflow runs on every commit to `main`, and can also be run manually. It type checks the project, runs the test in Chromium and uploads the HTML report as a `cucumber-report` artifact.

## Project Structure

```text
├── .github/workflows/cucumber.yml   # CI pipeline
├── features
│   └── book-ticket.feature          # Gherkin scenario
├── src
│   ├── pages                        # One page object per screen of the journey
│   │   ├── concerts-page.ts
│   │   ├── queue-page.ts
│   │   ├── seat-map-page.ts
│   │   ├── details-page.ts
│   │   └── confirmation-page.ts
│   ├── steps
│   │   └── booking.steps.ts         # Step definitions
│   └── support
│       ├── hooks.ts                 # Browser lifecycle, timeouts, screenshot on failure
│       └── world.ts                 # Per-scenario state and page objects
└── cucumber.config.ts               # Cucumber configuration
```

TypeScript runs directly on Node 24's built-in type stripping, so there is no transpiler or loader. `erasableSyntaxOnly` in `tsconfig.json` keeps the code to syntax Node can strip, e.g. no constructor parameter properties.

## AI Usage

- **Tools:** GitHub Copilot (agent mode in VS Code) using Claude Opus 5.5.

- **Scaffolding:** I used Claude to generate the initial boilerplate code (packages, configs, github workflow, formatting and ignore files).

Claude also created the majority of the building blocks for the `src/support` folder.

- **Locators:** drove a browser through the live app to read the real DOM for each screen (seat radios with `disabled`, the `output[name=picked]` element, the `.stat` blocks on the confirmation page) and AI grabbed them all for me - saved me a lot of time manually digging through the DOM.

- **Debugging:** the first loader choice (`tsx` via Cucumber's `loader` option) failed on Node 24 (`tsx must be loaded with --import`). Rather than work around it with `NODE_OPTIONS`, the transpiler was dropped in favour of Node's native type stripping, which meant rewriting constructor parameter properties and adding `erasableSyntaxOnly`.

- **Changed / rejected:** Claude initially opted for a 60 sec hard wait on the queue time. I opted to change this to 5 minutes as a rare just in case measure, however I also added a console warn for 30 seconds on queue time, meaning whoever is reading the report can see that a run completed successfully, but the queue time was longer than expected and may need some attention.

I also made modified cucumber/playwright script options. This included:

- allowing the user to view the steps completed after a run with `PWDEBUG=1 pnpm test` utilising a simple `pause` call for this specific script in the after hook. Before, the playwright inspector would close immediately - now it stays on the screen until the user resumes, meaning debugging can be completed faster.

- I also added a custom trace script for viewing the reports, again allowing for a lot more clarity during debugging as the user can see inside the exact `Given When Then` step that the test failed in.

- **Written myself:** I wrote the majority of the page object model myself along with the steps folder and feature file.
