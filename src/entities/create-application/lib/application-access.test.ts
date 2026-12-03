import { describe, expect, it } from 'vitest'
import { UserRoles } from '@/shared/types/user'
import { ApplicationCategory, ApplicationTypeEnum } from '../types/enums'
import { APPLICATIONS_DATA } from '../constants/constants'
import {
  getApplicationAccess,
  isCardDisabled,
  isCategoryClosed,
  isRegisteredInAppeals,
  isRegisteredInAppealsEndpoint,
} from './application-access'

describe('getApplicationAccess', () => {
  it('opens the crane and attraction registrations to organisations and citizens', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_CRANE, UserRoles.LEGAL)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_ATTRACTION, UserRoles.LEGAL)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_CRANE, UserRoles.INDIVIDUAL)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_ATTRACTION, UserRoles.INDIVIDUAL)).toBe('allowed')
  })

  it('keeps the other device, IRS and X-ray applications closed for now', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_BOILER, UserRoles.INDIVIDUAL)).toBe('disabled')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_TANKER, UserRoles.LEGAL)).toBe('disabled')
    expect(getApplicationAccess(ApplicationTypeEnum.DEREGISTER_EQUIPMENT, UserRoles.LEGAL)).toBe('disabled')
    expect(getApplicationAccess(ApplicationTypeEnum.RE_REGISTER_EQUIPMENT, UserRoles.INDIVIDUAL)).toBe('disabled')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_IRS, UserRoles.LEGAL)).toBe('disabled')
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_XRAY, UserRoles.LEGAL)).toBe('disabled')
  })

  it('leaves HF and accreditation open', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_HF, UserRoles.LEGAL)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.ACCREDIT_EXPERT, UserRoles.LEGAL)).toBe('allowed')
  })

  it('leaves the inspectors’ and managers’ own registrations open', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.ILLEGAL_REGISTER_BOILER, UserRoles.INSPECTOR)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.ILLEGAL_REGISTER_CRANE, UserRoles.INSPECTOR)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.ILLEGAL_REGISTER_ATTRACTION, UserRoles.INSPECTOR)).toBe('allowed')
    expect(getApplicationAccess(ApplicationTypeEnum.ILLEGAL_REGISTER_IRS, UserRoles.MANAGER)).toBe('allowed')
  })

  it('keeps the inspectors’ HF registration closed', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.ILLEGAL_REGISTER_HF, UserRoles.INSPECTOR)).toBe('disabled')
  })

  it('does not judge an edit of an existing record', () => {
    expect(getApplicationAccess(ApplicationTypeEnum.REGISTER_CRANE, UserRoles.LEGAL, { isUpdate: true })).toBe(
      'allowed'
    )
  })
})

describe('isCardDisabled', () => {
  it('leaves only the crane and attraction cards open among the devices', () => {
    const openDeviceCards = APPLICATIONS_DATA.filter(
      (item) => item.category === ApplicationCategory.EQUIPMENTS && !isCardDisabled(item)
    ).map((item) => item.type)

    expect(openDeviceCards).toEqual([ApplicationTypeEnum.REGISTER_CRANE, ApplicationTypeEnum.REGISTER_ATTRACTION])
  })
})

describe('isCategoryClosed', () => {
  it('names the tabs taken out of the grid', () => {
    expect(isCategoryClosed(ApplicationCategory.EQUIPMENTS)).toBe(false)
    expect(isCategoryClosed(ApplicationCategory.IRS)).toBe(true)
    expect(isCategoryClosed(ApplicationCategory.XRAY)).toBe(true)
    expect(isCategoryClosed(ApplicationCategory.HF)).toBe(false)
    expect(isCategoryClosed(ApplicationCategory.ACCREDITATION)).toBe(false)
    expect(isCategoryClosed(ApplicationCategory.ILLEGAL_IRS)).toBe(false)
  })
})

describe('isRegisteredInAppeals', () => {
  it('moves the inspectors’ HF, crane and attraction registrations to "Arizalar"', () => {
    const moved = APPLICATIONS_DATA.filter((item) => isRegisteredInAppeals(item.type)).map((item) => item.type)

    expect(moved.sort()).toEqual(
      [
        ApplicationTypeEnum.ILLEGAL_REGISTER_HF,
        ApplicationTypeEnum.ILLEGAL_REGISTER_CRANE,
        ApplicationTypeEnum.ILLEGAL_REGISTER_ATTRACTION,
      ].sort()
    )
  })

  it('knows their submissions by endpoint, and no other', () => {
    expect(isRegisteredInAppealsEndpoint('/appeals/hf/unofficial')).toBe(true)
    expect(isRegisteredInAppealsEndpoint('/appeals/equipment/unofficial/crane')).toBe(true)
    expect(isRegisteredInAppealsEndpoint('/appeals/equipment/unofficial/attraction')).toBe(true)
    expect(isRegisteredInAppealsEndpoint('/appeals/equipment/unofficial/boiler')).toBe(false)
    expect(isRegisteredInAppealsEndpoint('/appeals/hf/unofficial/reregister')).toBe(false)
    expect(isRegisteredInAppealsEndpoint('/appeals/xray/unofficial')).toBe(false)
  })
})
