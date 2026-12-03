import { UserRoles } from '@/shared/types/user'
import { applicationConfigs } from '../constants/config'
import { APPLICATIONS_DATA } from '../constants/constants'
import { ApplicationCategory, ApplicationTypeEnum } from '../types/enums'
import type { ApplicationCardItem } from '../types/types'

/**
 * Which application categories a role may submit.
 *
 * The lists mirror the tabs each role sees in the application grid, so a type
 * cannot be reached by typing its enum name into the URL.
 * CHAIRMAN is intentionally absent: it is not limited to a single grid.
 */
const CATEGORIES_BY_ROLE: Partial<Record<UserRoles, ApplicationCategory[]>> = {
  [UserRoles.LEGAL]: [
    ApplicationCategory.HF,
    ApplicationCategory.EQUIPMENTS,
    ApplicationCategory.IRS,
    ApplicationCategory.XRAY,
    ApplicationCategory.ACCREDITATION,
  ],
  [UserRoles.INDIVIDUAL]: [ApplicationCategory.EQUIPMENTS],
  [UserRoles.INSPECTOR]: [ApplicationCategory.ILLEGAL_HF, ApplicationCategory.ILLEGAL_EQUIPMENTS],
  [UserRoles.MANAGER]: [ApplicationCategory.ILLEGAL_IRS, ApplicationCategory.ILLEGAL_XRAY],
}

/** Whole categories closed for now; drop one from the list to open it again */
const CLOSED_CATEGORIES: ApplicationCategory[] = [ApplicationCategory.IRS, ApplicationCategory.XRAY]

/**
 * Categories open only in part for now, each with the applications it takes;
 * its other cards show as unavailable. Drop a category to open all of it.
 */
const PARTLY_OPEN_CATEGORIES: Partial<Record<ApplicationCategory, ApplicationTypeEnum[]>> = {
  // Of the devices, only cranes and attractions can be registered
  [ApplicationCategory.EQUIPMENTS]: [ApplicationTypeEnum.REGISTER_CRANE, ApplicationTypeEnum.REGISTER_ATTRACTION],
}

/**
 * The committee's own registrations of what the law now lets be registered by
 * application (the backend's PRIMARY appeal group): they are made and listed
 * under "Arizalar" with the applicants' appeals, no longer under "Ro'yxatga olish".
 */
const REGISTERED_IN_APPEALS: ApplicationTypeEnum[] = [
  ApplicationTypeEnum.ILLEGAL_REGISTER_HF,
  ApplicationTypeEnum.ILLEGAL_REGISTER_CRANE,
  ApplicationTypeEnum.ILLEGAL_REGISTER_ATTRACTION,
]

export const isRegisteredInAppeals = (type: ApplicationTypeEnum): boolean => REGISTERED_IN_APPEALS.includes(type)

/** Whether a signed submission to this endpoint is one of those registrations */
export const isRegisteredInAppealsEndpoint = (submitEndpoint: string): boolean =>
  REGISTERED_IN_APPEALS.some((type) => applicationConfigs[type]?.submitEndpoint === submitEndpoint)

/** A closed category keeps its tab out of the application grid */
export const isCategoryClosed = (category: ApplicationCategory): boolean => CLOSED_CATEGORIES.includes(category)

/** Temporarily unavailable: shown as such in the grid */
export const isCardDisabled = (item: ApplicationCardItem): boolean => {
  if (item.disabled) return true
  if (!item.category) return false

  const openTypes = PARTLY_OPEN_CATEGORIES[item.category]

  return isCategoryClosed(item.category) || (!!openTypes && !openTypes.includes(item.type))
}

/** Temporarily unavailable, both in the grid and by direct URL */
export const isApplicationDisabled = (type: ApplicationTypeEnum): boolean =>
  APPLICATIONS_DATA.some((item) => item.type === type && isCardDisabled(item))

export type ApplicationAccess = 'allowed' | 'disabled' | 'forbidden'

/**
 * `isUpdate` marks an edit of a record that already exists in the register.
 *
 * Neither gate below applies to an edit. Both answer "may this role submit a
 * new application of this type", while /register/update/:type/:id names an
 * ILLEGAL_REGISTER_* form for every record, whoever registered the object -
 * that segment picks the form, it does not claim who may act. Judging an edit
 * by it locked LEGAL and INDIVIDUAL out of their own records entirely, since
 * no ILLEGAL_* category is on either list. Who may edit record 123 depends on
 * owning it, which only the backend can answer.
 */
export const getApplicationAccess = (
  type: ApplicationTypeEnum,
  role?: UserRoles,
  { isUpdate = false }: { isUpdate?: boolean } = {}
): ApplicationAccess => {
  if (isUpdate) return 'allowed'

  if (isApplicationDisabled(type)) return 'disabled'

  const allowedCategories = role ? CATEGORIES_BY_ROLE[role] : undefined

  // Roles without an explicit list are not restricted here
  if (!allowedCategories) return 'allowed'

  const category = APPLICATIONS_DATA.find((item) => item.type === type)?.category

  if (!category) return 'allowed'

  return allowedCategories.includes(category) ? 'allowed' : 'forbidden'
}
