import { describe, expect, it } from 'vitest'
import { toAppealTypeFilterOptions } from './get-application-title'

describe('toAppealTypeFilterOptions', () => {
  it("offers the group's types in the backend's order, under the titles the table shows", () => {
    expect(
      toAppealTypeFilterOptions([
        { name: 'REGISTER_CRANE', label: 'Kran (backend)' },
        { name: 'REGISTER_HF', label: 'XICHO (backend)' },
      ])
    ).toEqual([
      { id: 'REGISTER_CRANE', name: 'Kranni ro‘yxatga olish' },
      { id: 'REGISTER_HF', name: 'XICHOni ro‘yxatga olish' },
    ])
  })

  it('leaves out types the table never shows and types this build does not know', () => {
    expect(
      toAppealTypeFilterOptions([
        { name: 'CHECK_DECLARATION', label: 'Deklaratsiya' },
        { name: 'SOMETHING_NEW', label: 'Yangi tur' },
        { name: 'REGISTER_XRAY', label: 'Rentgen' },
      ]).map((option) => option.id)
    ).toEqual(['REGISTER_XRAY'])
  })

  it('offers nothing until the types arrive', () => {
    expect(toAppealTypeFilterOptions()).toEqual([])
    expect(toAppealTypeFilterOptions([])).toEqual([])
  })
})
