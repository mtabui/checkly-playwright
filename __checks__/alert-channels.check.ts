import { EmailAlertChannel } from 'checkly/constructs'

export const emailAlert = new EmailAlertChannel('email-alert', {
  address: 'raccoon@checklyhq.com',
  sendFailure: true,
  sendRecovery: true,
  sendDegraded: false,
})
