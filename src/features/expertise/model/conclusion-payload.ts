import { ExpertiseTypeEnum } from '@/entities/expertise/model/constants'
import type { ConclusionPayload } from '@/entities/expertise/model/conclusion.types'
import type { AddExpertiseFormValues } from '@/entities/expertise/model/expertise.types'

const FILES_BY_TYPE = {
  [ExpertiseTypeEnum.LH]: ['projectDocPath'],
  [ExpertiseTypeEnum.XD]: ['declarationFilePath', 'calculationLetterPath', 'informationNotePath'],
} as const

type ConclusionFile = (typeof FILES_BY_TYPE)[keyof typeof FILES_BY_TYPE][number]

const CONCLUSION_FILES: ConclusionFile[] = Object.values(FILES_BY_TYPE).flat()

/** The files a conclusion of this type does not ask for: cleared when the type changes, so none is sent by mistake */
export const filesNotAskedBy = (type: ExpertiseTypeEnum): ConclusionFile[] => {
  const asked: readonly ConclusionFile[] =
    type in FILES_BY_TYPE ? FILES_BY_TYPE[type as keyof typeof FILES_BY_TYPE] : []
  return CONCLUSION_FILES.filter((file) => !asked.includes(file))
}

/**
 * The form's numbers go out as numbers; the three declaration files only with a
 * declaration, and the project documentation only with an LH conclusion.
 */
export const toConclusionPayload = ({
  customerTin,
  regionId,
  districtId,
  declarationFilePath,
  calculationLetterPath,
  informationNotePath,
  projectDocPath,
  ...values
}: AddExpertiseFormValues): ConclusionPayload => ({
  ...values,
  customerTin: Number(customerTin),
  regionId: Number(regionId),
  districtId: Number(districtId),
  ...(values.type === ExpertiseTypeEnum.XD && { declarationFilePath, calculationLetterPath, informationNotePath }),
  ...(values.type === ExpertiseTypeEnum.LH && { projectDocPath }),
})
