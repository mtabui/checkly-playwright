import {
  ApiCheck,
  ApiCheckProps,
  AssertionBuilder,
  CheckGroupV2,
  Frequency,
  RetryStrategyBuilder,
} from 'checkly/constructs'

export interface ApiTarget {
  id: number | string
  name: string
  url: string
}

/**
 * Creates one API check per target. Each check asserts:
 * - 200 status code
 * - response id matches target.id
 * - response name matches target.name
 * Pass `overrides` to change defaults like frequency or locations.
 */
export function createApiChecks(
  targets: ApiTarget[],
  group: CheckGroupV2,
  idPrefix = 'api',
  overrides: Partial<Omit<ApiCheckProps, 'request' | 'group' | 'name'>> = {},
) {
  return targets.map((target) =>
    new ApiCheck(`${idPrefix}-${target.id}`, {
      name: `${target.name} (${target.id})`,
      group,
      activated: true,
      frequency: Frequency.EVERY_5M,
      locations: ['us-east-1'],
      /* Retry since Render can take time to start up on a cold start */
      retryStrategy: RetryStrategyBuilder.linearStrategy({
        baseBackoffSeconds: 30,
        maxRetries: 2,
        sameRegion: true,
      }),
      maxResponseTime: 20000,
      degradedResponseTime: 5000,
      ...overrides,
      request: {
        method: 'GET',
        url: target.url,
        headers: [{ key: 'Authorization', value: 'Bearer {{API_TOKEN}}' }],
        assertions: [
          AssertionBuilder.statusCode().equals(200),
          AssertionBuilder.jsonBody('$.id').equals(target.id),
          AssertionBuilder.jsonBody('$.name').equals(target.name),
        ],
      },
    }),
  )
}
