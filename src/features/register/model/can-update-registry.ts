import { UserRoles } from '@/shared/types/user'

/**
 * Organisations and citizens may edit their HF records and every device, any
 * other type being a device, but not their IRS or X-ray records for now.
 */
const OWNER_ROLES = [UserRoles.LEGAL, UserRoles.INDIVIDUAL]
const OWNER_LOCKED_TYPES = ['IRS', 'XRAY']

export const canUpdateRegistryType = (type?: string | null, role?: UserRoles) => {
  const registryType = String(type ?? '').toUpperCase()

  if (role && OWNER_ROLES.includes(role) && OWNER_LOCKED_TYPES.includes(registryType)) return false

  return true
}
