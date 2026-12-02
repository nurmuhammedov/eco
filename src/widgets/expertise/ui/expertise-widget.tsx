import { ConclusionsTable, ConclusionTabs } from '@/features/expertise'
import { useCustomSearchParams, useData } from '@/shared/hooks'
import { TabKey } from '@/features/expertise/ui/conclusion-tabs'
import { Button } from '@/shared/components/ui/button'
import { AlertCircle, PlusCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { UserRoles } from '@/shared/types/user'
import { useAuth } from '@/shared/hooks/use-auth'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { TabsLayout } from '@/shared/layouts'
import { paramOneOf, paramText } from '@/shared/lib/url-params'
import type { ConclusionCount } from '@/entities/expertise/model/conclusion.types'
import { AccreditationStatus } from '@/entities/expertise/model/constants'
import { ExportExcelButton } from '@/shared/components/common'
import { conclusionFilters } from '@/features/expertise/model/conclusion-filters'

const ExpertiseWidget = () => {
  const { paramsObject, addParams } = useCustomSearchParams()
  const tab = paramOneOf(paramsObject.tab, Object.values(TabKey), TabKey.ALL)
  const periodType = paramText(paramsObject.periodType, 'CURRENT')
  const { user } = useAuth()
  const navigate = useNavigate()
  const handleTabChange = (tabKey: string) => {
    addParams({ tab: tabKey }, 'page')
  }

  const { data } = useData<ConclusionCount>('/conclusions/count')
  const { data: status } = useData<AccreditationStatus>('/accreditations/status', user?.role === UserRoles.LEGAL)

  const tabCounts = {
    [TabKey.ALL]: data?.allCount ?? 0,
    [TabKey.BI]: data?.bicount ?? 0,
    [TabKey.XD]: data?.xdcount ?? 0,
    [TabKey.TQ]: data?.tqcount ?? 0,
    [TabKey.LH]: data?.lhcount ?? 0,
    [TabKey.IX]: data?.ixcount ?? 0,
  }

  const handle = () => {
    navigate('/accreditations/add')
  }

  const isStopped = status === AccreditationStatus.STOPPED
  const isExpired = status === AccreditationStatus.EXPIRED
  const isExpiringSoon = status === AccreditationStatus.EXPIRING_SOON

  const showAddButton = status === AccreditationStatus.ACTIVE || isExpiringSoon

  // Every page of what the list below shows: the open type, its period and the column filters
  const exportButton = (
    <ExportExcelButton
      endpoint="/conclusions/export/excel"
      fileName="Xulosalar"
      params={conclusionFilters(paramsObject)}
    />
  )

  return (
    <div className="flex h-full flex-col gap-2 overflow-hidden">
      {user?.role === UserRoles.LEGAL && (
        <div className="flex items-center justify-end gap-4">
          {isStopped && (
            <Alert
              variant="destructive"
              className="m-0 flex h-10 w-full items-center border-red-200 bg-red-50 px-4 py-2 text-red-600"
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              <AlertDescription className="text-sm font-medium whitespace-nowrap">
                Ekspert tashkilotining faoliyati Qo‘mita tomonidan vaqtincha to‘xtatib qo‘yilgan!
              </AlertDescription>
            </Alert>
          )}

          {isExpired && (
            <Alert
              variant="destructive"
              className="m-0 flex h-10 w-full items-center border-red-200 bg-red-50 px-4 py-2 text-red-600"
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              <AlertDescription className="text-sm font-medium whitespace-nowrap">
                Ekspert tashkilotining akkreditatsiya muddati tugaganligi sababli tizimda yangi xulosa yaratish
                imkoniyati vaqtincha cheklandi!
              </AlertDescription>
            </Alert>
          )}

          {isExpiringSoon && (
            <Alert className="m-0 flex h-10 w-full items-center border-yellow-200 bg-yellow-50 px-4 py-2 text-yellow-700">
              <AlertCircle className="mr-2 h-4 w-4 text-yellow-700" />
              <AlertDescription className="text-sm font-medium whitespace-nowrap text-yellow-700">
                Diqqat! Ekspert tashkilotining akkreditatsiya muddati yaqinlashmoqda. Iltimos, muddatini uzaytirish
                choralarini ko‘ring!
              </AlertDescription>
            </Alert>
          )}

          {showAddButton && (
            <div className="flex gap-2">
              <Button onClick={handle}>
                <PlusCircle className="mr-2 h-4 w-4" /> Qo‘shish
              </Button>
              {(tab === TabKey.ALL || tab === TabKey.XD) && (
                <Button
                  onClick={() => navigate('/accreditations/old/add')}
                  variant="outline"
                  className="border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-white"
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Eski deklaratsiyani qo‘shish
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2 overflow-hidden">
        <ConclusionTabs activeTab={tab} onTabChange={handleTabChange} counts={tabCounts} />
        {tab === TabKey.XD ? (
          <TabsLayout
            activeTab={periodType === 'OLD' ? 'OLD' : 'CURRENT'}
            tabs={[
              { id: 'CURRENT', name: 'Joriy sanoat xavfsizligi deklaratsiyasi' },
              { id: 'OLD', name: 'Eski sanoat xavfsizligi deklaratsiyalari' },
            ]}
            onTabChange={(val) => addParams({ periodType: val }, 'page')}
            action={exportButton}
          />
        ) : (
          <div className="flex justify-end">{exportButton}</div>
        )}
        <ConclusionsTable />
      </div>
    </div>
  )
}

export default ExpertiseWidget
