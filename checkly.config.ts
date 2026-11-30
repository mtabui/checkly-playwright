import { defineConfig } from 'checkly'
import { e2eGroup } from './__checks__/groups.check'

/**
 * See https://www.checklyhq.com/docs/cli/project-structure/
 */
const config = defineConfig({
  /* A human friendly name for your project */
  projectName: 'checkly-playwright',
  /** A logical ID that needs to be unique across your Checkly account,
  * See https://www.checklyhq.com/docs/cli/constructs/ to learn more about logical IDs.
  */
  logicalId: 'checkly-playwright',
  /* The URL of this project's git repository, used to link checks to their source code */
  repoUrl: 'https://github.com/mtabui/checkly-playwright',
  /* Sets default values for Checks */
  checks: {
    /* A default for how often your Check should run in minutes */
    frequency: 10,
    /* Checkly data centers to run your Checks as monitors */
    locations: ['us-east-1', 'eu-central-1'],
    /* Added this so it will target all playwright tests */
    playwrightConfigPath: './playwright.config.ts',
    /* one suite that runs every Playwright test, in the E2E group */
    playwrightChecks: [
      {
        name: 'E2E Playwright tests',
        logicalId: 'all-e2e',
        group: e2eGroup,
        pwProjects: ['chromium'],
      },
    ],
    /** The Checkly Runtime identifier, determining npm packages and the Node.js version available at runtime.
     * See https://www.checklyhq.com/docs/cli/npm-packages/
     */
    // runtimeId: '2025.04',
    /* A glob pattern that matches the Checks inside your repo, see https://www.checklyhq.com/docs/constructs/including-checks/#checks-checkmatch */
    checkMatch: '**/__checks__/**/*.check.ts',
  },
  cli: {
    /* The default datacenter location to use when running npx checkly test */
    runLocation: 'eu-central-1',
    /* How many times to retry a failing test run when running `npx checkly test` or `npx checkly trigger` (max. 3) */
    retries: 0,
  },
})

export default config
