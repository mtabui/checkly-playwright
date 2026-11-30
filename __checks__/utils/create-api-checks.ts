import {
  ApiCheck,
  AssertionBuilder,
  CheckGroupV2,
  Frequency,
  RetryStrategyBuilder,
} from 'checkly/constructs'

export interface ApiTarget {
  id: number | string
  name: string
  profile_url: string
}

/**
 * Creates one API check per target. Each check asserts:
 * - 200 status code
 * - response id matches target.id
 * - response name matches target.name
 */
export function createApiChecks(
  targets: ApiTarget[],
  group: CheckGroupV2,
  idPrefix = 'api',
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
      request: {
        method: 'GET',
        url: target.profile_url,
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
