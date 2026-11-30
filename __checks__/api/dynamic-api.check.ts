import { apiGroup } from '../groups.check'
import { createApiChecks } from '../utils/create-api-checks'
import usersData from './users.json'

createApiChecks(usersData.users, apiGroup, 'user-profile')
