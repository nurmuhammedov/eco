import { UserRoles } from '@/shared/types/user'
import { RegistrationMode } from './registration-mode'

/** The backend's split of appeal types; which type falls in which group is decided there */
export enum AppealTypeGroup {
  PRIMARY = 'PRIMARY',
  OTHER = 'OTHER',
}

const APPLICANT_ROLES = [UserRoles.LEGAL, UserRoles.INDIVIDUAL]

/**
 * What each of the two lists asks the backend for.
 *
 * The law lets HF, cranes and attractions be registered by application, so
 * "Arizalar" lists that group whoever registered the object, and
 * "Ro'yxatga olish" lists all the rest. An applicant still sees only what they
 * filed themselves; they have no "Ro'yxatga olish" list at all.
 */
export const appealListScope = (
  page: RegistrationMode,
  role?: UserRoles
): { group: AppealTypeGroup; mode?: RegistrationMode } => {
  if (page === RegistrationMode.UNOFFICIAL) return { group: AppealTypeGroup.OTHER }

  if (role && APPLICANT_ROLES.includes(role)) return { group: AppealTypeGroup.PRIMARY, mode: RegistrationMode.OFFICIAL }

  return { group: AppealTypeGroup.PRIMARY }
}
