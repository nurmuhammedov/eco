import { describe, expect, it } from 'vitest'
import { conclusionFilters } from './conclusion-filters'

describe('conclusionFilters', () => {
  it('asks for every type on the "Barchasi" tab and leaves the page out', () => {
    expect(conclusionFilters({ page: 3, size: 20, legalName: 'Ekspert', customerTin: 301234567 })).toEqual({
      type: null,
      periodType: 'CURRENT',
      legalName: 'Ekspert',
      customerTin: 301234567,
    })
  })

  it('keeps to the open type tab', () => {
    expect(conclusionFilters({ tab: 'TQ', registryNumber: 'TQ-01' })).toEqual({
      type: 'TQ',
      periodType: 'CURRENT',
      registryNumber: 'TQ-01',
    })
  })

  it('takes the period only on the declarations tab', () => {
    expect(conclusionFilters({ tab: 'XD', periodType: 'OLD' })).toEqual({ type: 'XD', periodType: 'OLD' })
    expect(conclusionFilters({ tab: 'XD' })).toEqual({ type: 'XD', periodType: 'CURRENT' })
    // Left in the address bar from the declarations tab, it does not follow to another type
    expect(conclusionFilters({ tab: 'LH', periodType: 'OLD' })).toEqual({ type: 'LH', periodType: 'CURRENT' })
  })
})
