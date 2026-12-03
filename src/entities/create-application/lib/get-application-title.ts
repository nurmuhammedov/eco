import { APPLICATIONS_DATA, applicationsList } from '../constants/constants'
import { ApplicationTypeEnum } from '../types/enums'

/**
 * Human title of an appeal type.
 *
 * `applicationsList` holds every type the main backend can send, while
 * `APPLICATIONS_DATA` only holds the ones that have a creation card, so the
 * naming list comes first and the card list is a fallback.
 */
export const getApplicationTitle = (type?: ApplicationTypeEnum | string | null): string => {
  if (!type) return ''

  const value = String(type)

  return (
    applicationsList.find((item) => String(item.type) === value)?.title ||
    APPLICATIONS_DATA.find((item) => String(item.type) === value)?.title ||
    ''
  )
}

/** An appeal type as GET /appeals/types names it */
export interface AppealTypeOption {
  name: string
  label: string
}

/**
 * Options for the appeal type filter, built from the types the backend puts in
 * the list's group (GET /appeals/types?group=), so neither list offers the
 * other's types.
 *
 * The backend takes a single type per request, so this is a flat list. Types
 * that never appear in the appeals table are left out to keep it short, and so
 * are types this build does not know, since the list request drops those.
 */
export const toAppealTypeFilterOptions = (types: AppealTypeOption[] = []): { id: string; name: string }[] =>
  types.flatMap(({ name, label }) => {
    const item = applicationsList.find((entry) => String(entry.type) === name)

    return item && item.filterable !== false ? [{ id: name, name: item.title || label }] : []
  })

/** Whether the backend still knows this appeal type */
export const isKnownAppealType = (type?: string | null): boolean =>
  !!type && applicationsList.some((item) => String(item.type) === String(type))
