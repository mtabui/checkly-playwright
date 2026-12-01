import { apiGroup } from '../groups.check'
import { createApiChecks } from '../utils/create-api-checks'
import usersData from './users.json'

createApiChecks(
  usersData.users.map((u) => ({ id: u.id, name: u.name, url: u.profile_url })),
  apiGroup,
  'user-profile',
)
