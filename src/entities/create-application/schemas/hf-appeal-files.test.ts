import { describe, expect, it } from 'vitest'
import type { FileDto } from '@/shared/types'
import {
  HF_APPEAL_FILE_FIELDS,
  hfAppealFilesSchema,
  hfAppealFilesUpdateSchema,
  hfFilesSetToForm,
  hfFilesToForm,
} from './hf-appeal-files'

const PHOTO = 'files/mygov/hf/2026/october/27/1793101731394.zip'
const OPINION = 'files/mygov/hf/2026/october/27/1793101731390.zip'

const file = (path: string): FileDto => ({ path, number: null, expiryDate: null, uploadDate: null })

/** What a facility registered from a MyGov application holds: two loose files, no category */
const MYGOV_FILES = { expertOpinionPath: file(OPINION), photoPath: file(PHOTO) }

describe('the photographs MyGov sends with an HF application', () => {
  it('reach the edit form with the rest of the record’s files', () => {
    expect(hfFilesSetToForm(MYGOV_FILES)).toMatchObject({ expertOpinionPath: OPINION, photoPath: PHOTO })
    expect(hfFilesToForm({ categoryId: 7, files: MYGOV_FILES })['7']).toMatchObject({ photoPath: PHOTO })
    expect(hfFilesToForm({ multiCategoryFiles: { 7: MYGOV_FILES, 9: {} } })['7']).toMatchObject({ photoPath: PHOTO })
  })

  it('go back to the server with an edit, so saving does not erase them', () => {
    expect(hfAppealFilesUpdateSchema.parse({ photoPath: PHOTO })).toMatchObject({ photoPath: PHOTO })
    // Taken off by hand, they are cleared like any other file
    expect(hfAppealFilesUpdateSchema.parse({ photoPath: '' })).toMatchObject({ photoPath: null })
  })

  it('stay out of a registration, whose endpoint does not take them', () => {
    const parsed = hfAppealFilesSchema.parse({
      identificationCardPath: 'files/card.pdf',
      receiptPath: 'files/receipt.pdf',
      photoPath: PHOTO,
    })

    expect(parsed).not.toHaveProperty('photoPath')
  })

  it('leave the form carrying every file the update endpoint takes, as it replaces the whole set', () => {
    // UpdateHfFilesDto on the server, as of the 2026-12-01 jars
    expect(HF_APPEAL_FILE_FIELDS.map((item) => item.name).sort()).toEqual(
      [
        'appointmentOrderPath',
        'cadastralPassportPath',
        'expertOpinionPath',
        'identificationCardPath',
        'industrialSafetyDeclarationPath',
        'insurancePolicyPath',
        'licensePath',
        'managerAttestationPath',
        'permitPath',
        'photoPath',
        'projectDocumentationPath',
        'receiptPath',
        'regulationPath',
        'staffAttestationPath',
      ].sort()
    )
  })
})
