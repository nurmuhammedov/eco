import { describe, expect, it } from 'vitest'
import { UserRoles } from '@/shared/types/user'
import { AppealTypeGroup, appealListScope } from './appeal-list-scope'
import { RegistrationMode } from './registration-mode'

describe('appealListScope', () => {
  it('gives staff every HF, crane and attraction appeal in "Arizalar", whoever registered it', () => {
    for (const role of [
      UserRoles.INSPECTOR,
      UserRoles.REGIONAL,
      UserRoles.MANAGER,
      UserRoles.HEAD,
      UserRoles.CHAIRMAN,
      UserRoles.PROCURATOR,
    ]) {
      expect(appealListScope(RegistrationMode.OFFICIAL, role)).toEqual({ group: AppealTypeGroup.PRIMARY })
    }
  })

  it('keeps applicants to what they filed themselves', () => {
    for (const role of [UserRoles.LEGAL, UserRoles.INDIVIDUAL]) {
      expect(appealListScope(RegistrationMode.OFFICIAL, role)).toEqual({
        group: AppealTypeGroup.PRIMARY,
        mode: RegistrationMode.OFFICIAL,
      })
    }
  })

  it('puts every other type in "Ro\'yxatga olish"', () => {
    expect(appealListScope(RegistrationMode.UNOFFICIAL, UserRoles.INSPECTOR)).toEqual({ group: AppealTypeGroup.OTHER })
    expect(appealListScope(RegistrationMode.UNOFFICIAL)).toEqual({ group: AppealTypeGroup.OTHER })
  })
})
