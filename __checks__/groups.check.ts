import { CheckGroupV2, AlertEscalationBuilder } from 'checkly/constructs'
import { emailAlert } from './alert-channels.check'

const alertOnFirstFailure = AlertEscalationBuilder.runBasedEscalation(1)

export const e2eGroup = new CheckGroupV2('e2e-group', {
  name: 'E2E Playwright tests',
  activated: true,
  muted: false,
  tags: ['e2e', 'playwright'],
  alertChannels: [emailAlert],
  alertEscalationPolicy: alertOnFirstFailure,
})

export const apiGroup = new CheckGroupV2('api-group', {
  name: 'Dynamic API checks',
  activated: true,
  muted: false,
  tags: ['api'],
  alertChannels: [emailAlert],
  alertEscalationPolicy: alertOnFirstFailure,
})
