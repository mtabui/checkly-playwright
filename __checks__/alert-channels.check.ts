import { EmailAlertChannel } from 'checkly/constructs'

export const emailAlert = new EmailAlertChannel('email-alert', {
  address: 'm4buiucsd@gmail.com',
  sendFailure: true,
  sendRecovery: true,
  sendDegraded: false,
})
