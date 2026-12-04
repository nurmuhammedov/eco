import { describe, expect, it } from 'vitest'
import { addExpertiseSchema } from './expertise.schema'

const conclusion = {
  customerTin: '204464640',
  customerPhoneNumber: '+998901234567',
  hfId: null,
  objectName: 'Gaz to‘ldirish shoxobchasi',
  regionId: '5',
  districtId: '51',
  expertiseName: 'Sanoat xavfsizligi ekspertizasi',
  address: 'Samarqand sh., Ibn Sino MFY',
}

const failedPaths = (values: object) => {
  const result = addExpertiseSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('addExpertiseSchema', () => {
  it('asks an LH conclusion for the project documentation it was given on', () => {
    expect(failedPaths({ ...conclusion, type: 'LH' })).toEqual(['projectDocPath'])
    expect(failedPaths({ ...conclusion, type: 'LH', projectDocPath: '' })).toEqual(['projectDocPath'])
    expect(failedPaths({ ...conclusion, type: 'LH', projectDocPath: 'accreditations/conclusions/loyiha.pdf' })).toEqual(
      []
    )
  })

  it('asks no other type for it', () => {
    for (const type of ['TQ', 'BI', 'IX']) expect(failedPaths({ ...conclusion, type })).toEqual([])
  })

  it('still asks a declaration for its three files', () => {
    expect(failedPaths({ ...conclusion, type: 'XD' })).toEqual([
      'declarationFilePath',
      'calculationLetterPath',
      'informationNotePath',
    ])
  })
})
