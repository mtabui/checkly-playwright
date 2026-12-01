# checkly-playwright

Synthetic monitoring for this project, managed as code with the [Checkly CLI](https://www.checklyhq.com/docs/cli/).

## What gets deployed

| Check | Source | Group | Schedule |
|---|---|---|---|
| **E2E Playwright tests** (Playwright Check Suite) | every `*.spec.ts` in `tests/` | E2E Playwright tests | every 10 min, us-east-1 + eu-central-1, Chromium |
| **User profile API checks** (one per entry) | `__checks__/api/users.json` | Dynamic API checks | every 5 min, us-east-1 |

Any failing check sends an email alert (first failed run, after retries).

## Project layout

```
tests/                          # all Playwright tests (picked up automatically)
  automation-exercise-checkout.spec.ts
  pokeapi-pikachu-type.spec.ts
__checks__/
  groups.check.ts               # the two check groups + alerting
  alert-channels.check.ts       # email alert channel
  api/
    users.json                  # API targets
    dynamic-api.check.ts        # creates one API check per target
  utils/
    create-api-checks.ts        # reusable createApiChecks() function
checkly.config.ts               # Checkly project config
playwright.config.ts            # Playwright config used by the check suite
```

## Setup

```bash
npm install
npx checkly login
```

The API checks need an auth token. It is stored in Checkly as a secret and is never committed to this repo. To add your auth token run the command below, making sure to replace `<token>` with your token:

```bash
npx checkly env add API_TOKEN <token> --secret
```

Use only the token value (no `Bearer ` prefix); the check adds it in the header.

## Usage

```bash
npm run pw:test                 # run the Playwright tests locally (Chromium)
npm run checkly:test            # run all checks once on Checkly infrastructure
npm run checkly:deploy:preview  # show what a deploy would change
npm run checkly:deploy          # deploy checks as scheduled monitors
```

### Add a Playwright test

Create a `*.spec.ts` file in `tests/` and deploy. The check suite picks it up automatically.

### Add an API target

Add an entry to `__checks__/api/users.json` with `id`, `name` and `profile_url`, then deploy.

To monitor a different list, create another JSON file and map it to `{ id, name, url }`:

```ts
createApiChecks(
  otherData.items.map((i) => ({ id: i.id, name: i.name, url: i.endpoint })),
  apiGroup,
  'other-prefix',
  { frequency: Frequency.EVERY_15M }, // optional overrides
)
```
