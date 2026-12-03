import { ApplicationStatus, ApplicationStatusForInspector } from '@/entities/application'
import { UserRoles } from '@/shared/types/user'
import { useCustomSearchParams, useData, useTranslatedObject } from '@/shared/hooks'
import { useAuth } from '@/shared/hooks/use-auth'
import { useMemo } from 'react'
import { RegistrationMode } from '../model/registration-mode'
import { appealListScope } from '../model/appeal-list-scope'

export const useApplicationPage = (mode: RegistrationMode) => {
  const { addParams } = useCustomSearchParams()
  const { user } = useAuth()
  const userRole = user?.role
  // The counts take the list's own group, so each badge matches the rows under it
  const scope = appealListScope(mode, userRole)

  const { data: inspectorInProcessCount = 0 } = useData<number>('/appeals/count', userRole === UserRoles.INSPECTOR, {
    status: ApplicationStatus.IN_PROCESS,
    ...scope,
  })

  const { data: regionalNewCount = 0 } = useData<number>('/appeals/count', userRole === UserRoles.REGIONAL, {
    status: ApplicationStatus.NEW,
    ...scope,
  })

  const { data: regionalAgreementCount = 0 } = useData<number>('/appeals/count', userRole === UserRoles.REGIONAL, {
    status: ApplicationStatus.IN_AGREEMENT,
    ...scope,
  })

  const { data: managerApprovalCount = 0 } = useData<number>('/appeals/count', userRole === UserRoles.MANAGER, {
    status: ApplicationStatus.IN_APPROVAL,
    ...scope,
  })

  const applicationStatusList = useTranslatedObject(ApplicationStatus, 'application_status', false)

  const ApplicationStatusForInspectorList = useTranslatedObject(
    ApplicationStatusForInspector,
    'application_status',
    false
  )

  const handleChangeTab = (tab: string) => addParams({ status: tab }, 'page')

  const applicationStatus = useMemo(() => {
    const baseList = userRole === UserRoles.INSPECTOR ? ApplicationStatusForInspectorList : applicationStatusList

    return baseList.map((status) => {
      let count = 0
      switch (status.id) {
        case ApplicationStatus.IN_PROCESS:
          if (userRole === UserRoles.INSPECTOR) count = inspectorInProcessCount
          break
        case ApplicationStatus.NEW:
          if (userRole === UserRoles.REGIONAL) count = regionalNewCount
          break
        case ApplicationStatus.IN_AGREEMENT:
          if (userRole === UserRoles.REGIONAL) count = regionalAgreementCount
          break
        case ApplicationStatus.IN_APPROVAL:
          if (userRole === UserRoles.MANAGER) count = managerApprovalCount
          break
      }

      if (count > 0) {
        return { ...status, count }
      }

      return status
    })
  }, [
    userRole,
    applicationStatusList,
    ApplicationStatusForInspectorList,
    inspectorInProcessCount,
    regionalNewCount,
    regionalAgreementCount,
    managerApprovalCount,
  ])

  return {
    handleChangeTab,
    applicationStatus,
  }
}
