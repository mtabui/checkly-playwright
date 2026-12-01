# checkly-playwright

Synthetic monitoring managed as code with the [Checkly CLI](https://www.checklyhq.com/docs/cli/).

## What gets deployed

| Check | Defined in | Group | Schedule |
|---|---|---|---|
| **E2E Playwright tests** (Playwright Check Suite) | every `*.spec.ts` in `tests/` | E2E Playwright tests | every 10 min, us-east-1 + eu-central-1, Chromium |
| **API checks**, one per entry | `__checks__/api/users.json` | Dynamic API checks | every 5 min, us-east-1 |

A failing check sends an email alert on the first failed run (after retries). The address is set in `__checks__/alert-channels.check.ts`.

```
tests/                    Playwright tests
__checks__/
  groups.check.ts         check groups and alerting
  alert-channels.check.ts email alert channel
  api/                    API targets (users.json) and the check file that reads them
  utils/                  reusable createApiChecks() function
checkly.config.ts         Checkly project config
playwright.config.ts      Playwright config used by the check suite
```

## Setup

```bash
npm ci              # installs the exact versions in package-lock.json
npx checkly login
```

Store the API auth token in Checkly as a secret. Use the token value only, without `Bearer `:

```bash
npx checkly env add API_TOKEN <token> --secret
```

The token is never committed to this repo; checks reference it as `{{API_TOKEN}}`.

## Usage

| Command | What it does |
|---|---|
| `npm run pw:test` | Run the Playwright tests locally (Chromium) |
| `npm run checkly:test` | Run all checks once on Checkly and record a test session |
| `npm run checkly:deploy:preview` | Show what a deploy would change |
| `npm run checkly:deploy` | Deploy the checks as scheduled monitors |

These scripts are optional shortcuts; `npx playwright test` and `npx checkly <command>` work the same way.

## Adding checks

**Playwright test:** add a `*.spec.ts` file to `tests/` and deploy. The check suite picks it up automatically.

**API target:** add an entry with `id`, `name` and `profile_url` to `__checks__/api/users.json` and deploy.

**Another list of endpoints:** create a JSON file, map its entries to `{ id, name, url }`, and call the helper. Overrides such as frequency are optional:

```ts
createApiChecks(
  otherData.items.map((i) => ({ id: i.id, name: i.name, url: i.endpoint })),
  apiGroup,
  'other-prefix',
  { frequency: Frequency.EVERY_15M },
)
```

## CI/CD (optional)

`.github/workflows/checkly-deploy.yml` tests and deploys the checks from GitHub Actions. It only runs manually (**Actions → Deploy Checkly checks → Run workflow**). To deploy on every push to `main`, uncomment the `push` trigger.

The workflow needs two values from **Checkly**, saved as secrets in your **GitHub** repository.

**1. Get the values in Checkly**

| Value | Where to find it in Checkly |
|---|---|
| API key | **User settings → API keys → Create API key**. Copy it immediately; it is only shown once. |
| Account ID | **Account settings → General**, or run `npx checkly whoami`. |

**2. Add them as secrets in GitHub**

In your GitHub repository, go to **Settings → Secrets and variables → Actions → New repository secret** and create:

| GitHub secret name | Value |
|---|---|
| `CHECKLY_API_KEY` | the Checkly API key from step 1 |
| `CHECKLY_ACCOUNT_ID` | the Checkly account ID from step 1 |

`CHECKLY_API_KEY` lets the CLI sign in to your Checkly account. It is **not** the bearer token the API checks send to your endpoints; that one is `API_TOKEN` and stays in Checkly's environment variables (see Setup).

For production pipelines, prefer a **service API key** (Account settings → Service API keys, Starter plan and above). It belongs to the account, so deploys keep working if the person who created a user key leaves.
