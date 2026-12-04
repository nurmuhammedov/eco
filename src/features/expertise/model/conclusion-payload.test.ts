import { describe, expect, it } from 'vitest'
import { ExpertiseTypeEnum } from '@/entities/expertise/model/constants'
import type { AddExpertiseFormValues } from '@/entities/expertise/model/expertise.types'
import { filesNotAskedBy, toConclusionPayload } from './conclusion-payload'

/** A form where every file was attached, whatever the type asks for */
const formValues = (type: ExpertiseTypeEnum): AddExpertiseFormValues => ({
  customerTin: '204464640',
  customerPhoneNumber: '+998901234567',
  hfId: null,
  type,
  objectName: 'Gaz to‘ldirish shoxobchasi',
  regionId: '5',
  districtId: '51',
  expertiseName: 'Sanoat xavfsizligi ekspertizasi',
  address: 'Samarqand sh., Ibn Sino MFY',
  declarationFilePath: 'declarations/deklaratsiya.pdf',
  calculationLetterPath: 'declarations/hisob-kitob.pdf',
  informationNotePath: 'declarations/axborotnoma.pdf',
  projectDocPath: 'accreditations/conclusions/loyiha.pdf',
})

const DECLARATION_FILES = ['declarationFilePath', 'calculationLetterPath', 'informationNotePath']

describe('filesNotAskedBy', () => {
  it('clears the declaration files when the type changes to LH, and keeps the project documentation', () => {
    expect(filesNotAskedBy(ExpertiseTypeEnum.LH)).toEqual(DECLARATION_FILES)
  })

  it('clears the project documentation when the type changes to a declaration', () => {
    expect(filesNotAskedBy(ExpertiseTypeEnum.XD)).toEqual(['projectDocPath'])
  })

  it('clears every file for a type that asks for none', () => {
    for (const type of [ExpertiseTypeEnum.TQ, ExpertiseTypeEnum.BI, ExpertiseTypeEnum.IX]) {
      expect(filesNotAskedBy(type)).toEqual(['projectDocPath', ...DECLARATION_FILES])
    }
  })
})

describe('toConclusionPayload', () => {
  it('sends an LH conclusion with the project documentation it was given on', () => {
    const payload = toConclusionPayload(formValues(ExpertiseTypeEnum.LH))

    expect(payload).toMatchObject({
      type: 'LH',
      projectDocPath: 'accreditations/conclusions/loyiha.pdf',
      customerTin: 204464640,
      regionId: 5,
      districtId: 51,
    })
    for (const key of DECLARATION_FILES) expect(payload).not.toHaveProperty(key)
  })

  it('sends a declaration with its three files and no project documentation', () => {
    const payload = toConclusionPayload(formValues(ExpertiseTypeEnum.XD))

    expect(payload).toMatchObject({
      declarationFilePath: 'declarations/deklaratsiya.pdf',
      calculationLetterPath: 'declarations/hisob-kitob.pdf',
      informationNotePath: 'declarations/axborotnoma.pdf',
    })
    expect(payload).not.toHaveProperty('projectDocPath')
  })

  it('sends the other types with neither', () => {
    for (const type of [ExpertiseTypeEnum.TQ, ExpertiseTypeEnum.BI, ExpertiseTypeEnum.IX]) {
      const payload = toConclusionPayload(formValues(type))

      for (const key of ['projectDocPath', ...DECLARATION_FILES]) expect(payload).not.toHaveProperty(key)
    }
  })
})
